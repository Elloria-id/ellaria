
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { PaymentStatus, Role, TransactionType } from '@prisma/client'

async function requireAdmin() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      username: true,
      role: true,
      isBanned: true,
      userRoles: {
        select: { role: true },
      },
    },
  })

  if (!user || user.isBanned) return null

  const roles = new Set<Role>([
    user.role,
    ...user.userRoles.map((item) => item.role),
  ])

  if (
    !roles.has(Role.ADMIN) &&
    !roles.has(Role.FOUNDER)
  ) {
    return null
  }

  return user
}

export async function GET() {
  try {
    const admin = await requireAdmin()

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: 'Tidak memiliki akses',
        },
        { status: 403 }
      )
    }

    const payments = await prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        package: {
          select: {
            id: true,
            name: true,
            coins: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: payments,
    })
  } catch (error) {
    console.error('ADMIN PAYMENTS GET ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal mengambil pembayaran',
      },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin()

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: 'Tidak memiliki akses',
        },
        { status: 403 }
      )
    }

    const body = await request.json()

    const paymentId =
      typeof body.paymentId === 'string'
        ? body.paymentId.trim()
        : ''

    const action =
      typeof body.action === 'string'
        ? body.action.trim().toUpperCase()
        : ''

    const adminNote =
      typeof body.adminNote === 'string'
        ? body.adminNote.trim().slice(0, 500)
        : ''

    if (!paymentId) {
      return NextResponse.json(
        {
          success: false,
          message: 'ID pembayaran wajib diisi',
        },
        { status: 400 }
      )
    }

    if (!['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Aksi pembayaran tidak valid',
        },
        { status: 400 }
      )
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        package: true,
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    })

    if (!payment) {
      return NextResponse.json(
        {
          success: false,
          message: 'Pembayaran tidak ditemukan',
        },
        { status: 404 }
      )
    }

    if (payment.status !== PaymentStatus.PENDING) {
      return NextResponse.json(
        {
          success: false,
          message: 'Pembayaran sudah pernah diproses',
        },
        { status: 409 }
      )
    }

    if (action === 'APPROVE' && payment.package.coins <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Jumlah koin paket tidak valid',
        },
        { status: 400 }
      )
    }

    const result = await prisma.$transaction(async (tx) => {
      const newStatus =
        action === 'APPROVE'
          ? PaymentStatus.PAID
          : PaymentStatus.REJECTED

      // Mengunci proses berdasarkan status PENDING.
      // Mencegah pembayaran diproses dua kali.
      const updated = await tx.payment.updateMany({
        where: {
          id: paymentId,
          status: PaymentStatus.PENDING,
        },
        data: {
          status: newStatus,
          adminNote: adminNote || null,
          reviewedAt: new Date(),
        },
      })

      if (updated.count !== 1) {
        throw new Error('PAYMENT_ALREADY_PROCESSED')
      }

      let newBalance: number | null = null

      if (action === 'APPROVE') {
        const updatedUser = await tx.user.update({
          where: {
            id: payment.userId,
          },
          data: {
            coins: {
              increment: payment.package.coins,
            },
          },
          select: {
            coins: true,
          },
        })

        newBalance = updatedUser.coins

        await tx.coinTransaction.create({
          data: {
            userId: payment.userId,
            type: TransactionType.TOPUP,
            amount: payment.package.coins,
            balance: updatedUser.coins,
            referenceId: payment.id,
            description: `Top up ${payment.package.name}`,
          },
        })
      }

      await tx.auditLog.create({
        data: {
          userId: admin.id,
          action:
            action === 'APPROVE'
              ? 'PAYMENT_APPROVED'
              : 'PAYMENT_REJECTED',
          targetId: payment.id,
          targetType: 'PAYMENT',
          details: {
            username: payment.user.username,
            amount: payment.amount,
            packageName: payment.package.name,
            coins:
              action === 'APPROVE'
                ? payment.package.coins
                : 0,
            adminNote,
          },
        },
      })

      return {
        status: newStatus,
        balance: newBalance,
      }
    })

    return NextResponse.json({
      success: true,
      message:
        action === 'APPROVE'
          ? 'Pembayaran disetujui dan koin berhasil ditambahkan'
          : 'Pembayaran berhasil ditolak',
      data: {
        paymentId,
        status: result.status,
        balance: result.balance,
      },
    })
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === 'PAYMENT_ALREADY_PROCESSED'
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Pembayaran sudah diproses oleh admin lain',
        },
        { status: 409 }
      )
    }

    console.error('ADMIN PAYMENTS PATCH ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal memproses pembayaran',
      },
      { status: 500 }
    )
  }
}
