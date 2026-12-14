
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { PaymentService } from '@/lib/payments/payment.service'
import { Role } from '@prisma/client'

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const paymentId =
      typeof params.id === 'string' ? params.id.trim() : ''

    if (!paymentId) {
      return NextResponse.json(
        { success: false, message: 'ID pembayaran tidak valid' },
        { status: 400 }
      )
    }

    // Periksa kepemilikan sebelum melakukan polling ke provider.
    const paymentAccess = await prisma.payment.findUnique({
      where: { id: paymentId },
      select: {
        id: true,
        userId: true,
      },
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
        userRoles: {
          select: { role: true },
        },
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

    // Status provider hanya diperiksa setelah otorisasi berhasil.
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
    
