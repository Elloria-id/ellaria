
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { addCoinsInTransaction } from '@/lib/coins/wallet.service'
import { tripayProvider } from '@/lib/payments/Tripay'
import { shouldSendNotification } from '@/lib/notifications/shouldSendNotification'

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
      where: {
        status: {
          in: ['PENDING', 'PAID'],
        },
      },
      include: { package: true },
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

    if (payment.status === 'PAID') {
      return NextResponse.json({
        success: true,
        message: 'Pembayaran sudah diproses sebelumnya',
      })
    }

    if (payment.status !== 'PENDING') {
      return NextResponse.json({
        success: true,
        message: 'Status pembayaran sudah tidak pending',
      })
    }

    if (status === 'PAID') {
      const credited = await prisma.$transaction(async (tx) => {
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

        if (updated.count !== 1) return false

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

      if (credited) {
        try {
          const shouldNotify = await shouldSendNotification(
            payment.userId,
            'TOPUP_COMPLETED'
          )

          if (shouldNotify) {
            await prisma.notification.create({
              data: {
                userId: payment.userId,
                type: 'TOPUP_COMPLETED',
                title: 'Top Up Berhasil',
                message: `${payment.package.coins} Ellaria Coins berhasil ditambahkan ke wallet kamu.`,
                data: {
                  paymentId: payment.id,
                  coins: payment.package.coins,
                  amount: payment.amount,
                },
              },
            })
          }
        } catch (notificationError) {
          console.error(
            'Top up notification error:',
            notificationError
          )
        }
      }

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
