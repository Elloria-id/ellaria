
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { PaymentService } from '@/lib/payments/payment.service'
import { Role } from '@prisma/client'

type RouteContext = {
  params: { id: string } | Promise<{ id: string }>
}

export async function GET(
  _req: Request,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const params = await context.params
    const paymentId =
      typeof params.id === 'string' ? params.id.trim() : ''

    if (!paymentId) {
      return NextResponse.json(
        { success: false, message: 'ID pembayaran tidak valid' },
        { status: 400 }
      )
    }

    const paymentAccess = await prisma.payment.findUnique({
      where: { id: paymentId },
      select: { id: true, userId: true },
    })

    if (!paymentAccess) {
      return NextResponse.json(
        { success: false, message: 'Payment tidak ditemukan' },
        { status: 404 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        role: true,
        isBanned: true,
        userRoles: { select: { role: true } },
      },
    })

    if (!user || user.isBanned) {
      return NextResponse.json(
        { success: false, message: 'Akun tidak memiliki akses' },
        { status: 403 }
      )
    }

    const roles = new Set<Role>([
      user.role,
      ...user.userRoles.map((item) => item.role),
    ])

    const isAdmin =
      roles.has(Role.ADMIN) || roles.has(Role.FOUNDER)

    const isOwner = paymentAccess.userId === user.id

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 }
      )
    }

    const payment = await PaymentService.getPaymentStatus(paymentId)

    if (!payment) {
      return NextResponse.json(
        { success: false, message: 'Payment tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        id: payment.id,
        userId: payment.userId,
        packageId: payment.packageId,
        amount: payment.amount,
        status: payment.status,
        provider: payment.provider,
        proofImage: payment.proofImage,
        reviewedAt: payment.reviewedAt,
        expiresAt: payment.expiresAt,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
        package: payment.package,
        user: payment.user,
      },
    })
  } catch (error) {
    console.error('PAYMENT STATUS GET ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal mengambil status pembayaran',
      },
      { status: 500 }
    )
  }
}

export async function POST(
  req: Request,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const params = await context.params
    const paymentId =
      typeof params.id === 'string' ? params.id.trim() : ''

    if (!paymentId) {
      return NextResponse.json(
        { success: false, message: 'ID pembayaran tidak valid' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, isBanned: true },
    })

    if (!user || user.isBanned) {
      return NextResponse.json(
        { success: false, message: 'Akun tidak memiliki akses' },
        { status: 403 }
      )
    }

    let body: unknown

    try {
      body = await req.json()
    } catch {
      return NextResponse.json(
        { success: false, message: 'Format permintaan tidak valid' },
        { status: 400 }
      )
    }

    if (
      !body ||
      typeof body !== 'object' ||
      typeof (body as Record<string, unknown>).storageKey !== 'string'
    ) {
      return NextResponse.json(
        { success: false, message: 'Bukti pembayaran tidak valid' },
        { status: 400 }
      )
    }

    const storageKey = (
      body as Record<string, string>
    ).storageKey.trim()

    const escapedUserId = user.id.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    )

    const proofPattern = new RegExp(
      `^proofs/${escapedUserId}-[0-9a-f-]{36}\\.(jpg|png|webp)$`,
      'i'
    )

    if (!proofPattern.test(storageKey)) {
      return NextResponse.json(
        { success: false, message: 'Bukti bukan milik akun ini' },
        { status: 400 }
      )
    }

    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId: user.id,
      },
      select: {
        id: true,
        status: true,
        provider: true,
      },
    })

    if (!payment) {
      return NextResponse.json(
        { success: false, message: 'Payment tidak ditemukan' },
        { status: 404 }
      )
    }

    if (payment.status !== 'PENDING') {
      return NextResponse.json(
        { success: false, message: 'Pembayaran tidak lagi menunggu bukti' },
        { status: 409 }
      )
    }

    if (payment.provider === 'TRIPAY') {
      return NextResponse.json(
        { success: false, message: 'Pembayaran ini menggunakan checkout otomatis' },
        { status: 400 }
      )
    }

    const updated = await prisma.payment.updateMany({
      where: {
        id: payment.id,
        userId: user.id,
        status: 'PENDING',
        provider: payment.provider,
      },
      data: {
        proofImage: storageKey,
      },
    })

    if (updated.count !== 1) {
      return NextResponse.json(
        { success: false, message: 'Pembayaran berubah. Muat ulang dan coba lagi.' },
        { status: 409 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Bukti pembayaran berhasil dikaitkan',
    })
  } catch (error) {
    console.error('PAYMENT PROOF ATTACH ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal menyimpan bukti pembayaran',
      },
      { status: 500 }
    )
  }
}
    
