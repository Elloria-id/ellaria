
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { addCoinsInTransaction } from '@/lib/coins/wallet.service'
import { tripayProvider } from '@/lib/payments/Tripay'

export async function POST(req: Request) {
  try {
    const signature =
      req.headers.get('x-callback-signature') ||
      req.headers.get('x-signature') ||
      ''

    const payload = await req.json()

    if (!tripayProvider.validateCallback(payload, signature)) {
      return NextResponse.json(
        { success: false, message: 'Invalid signature' },
        { status: 403 }
      )
    }

    const merchantRef = payload?.merchant_ref
    const reference = payload?.reference
    const status = payload?.status

    if (
      typeof merchantRef !== 'string' ||
      typeof reference !== 'string' ||
      !merchantRef ||
      !reference
    ) {
      return NextResponse.json(
        { success: false, message: 'Data callback tidak lengkap' },
        { status: 400 }
      )
    }

    const payments = await prisma.payment.findMany({
      where: { status: 'PENDING' },
      include: {
        package: true,
      },
    })

    const payment = payments.find((item) => {
      if (!item.adminNote) return false

      try {
        const metadata = JSON.parse(item.adminNote)

        return (
          metadata.merchantRef === merchantRef &&
          metadata.reference === reference &&
          metadata.provider === 'TRIPAY'
        )
      } catch {
        return false
      }
    })

    if (!payment) {
      return NextResponse.json(
        { success: false, message: 'Payment tidak ditemukan' },
        { status: 404 }
      )
    }

    if (status === 'PAID') {
      const credited = await prisma.$transaction(async (tx) => {
        // Atomic status transition: only one callback can claim this payment.
        const updated = await tx.payment.updateMany({
          where: {
            id: payment.id,
            status: 'PENDING',
          },
          data: {
            status: 'PAID',
            reviewedAt: new Date(),
            adminNote: JSON.stringify({
              merchantRef,
              reference,
              status: 'PAID',
              provider: 'TRIPAY',
            }),
          },
        })

        if (updated.count !== 1) {
          return false
        }

        // Credit coins in the same transaction as the payment status.
        await addCoinsInTransaction(
          tx,
          payment.userId,
          payment.package.coins,
          'TOPUP',
          payment.id,
          `Top up ${payment.package.coins} coin`
        )

        return true
      })

      return NextResponse.json({
        success: true,
        message: credited
          ? 'Pembayaran berhasil dan coin telah ditambahkan'
          : 'Pembayaran sudah diproses sebelumnya',
      })
    }

    if (status === 'EXPIRED' || status === 'FAILED') {
      await prisma.payment.updateMany({
        where: {
          id: payment.id,
          status: 'PENDING',
        },
        data: {
          status: status === 'EXPIRED' ? 'EXPIRED' : 'REJECTED',
          reviewedAt: new Date(),
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Callback diterima',
    })
  } catch (error) {
    console.error('Payment webhook error:', error)

    return NextResponse.json(
      { success: false, message: 'Webhook error' },
      { status: 500 }
    )
  }
}
