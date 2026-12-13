
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { tripayProvider } from '@/lib/payments/Tripay'

export async function POST(req: Request) {
  let paymentId: string | null = null

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const packageId = body?.packageId
    const method = body?.method || 'QRIS2'

    if (typeof packageId !== 'string' || !packageId.trim()) {
      return NextResponse.json(
        { success: false, message: 'packageId wajib diisi' },
        { status: 400 }
      )
    }

    const coinPackage = await prisma.coinPackage.findUnique({
      where: { id: packageId },
    })

    if (!coinPackage || !coinPackage.isActive) {
      return NextResponse.json(
        { success: false, message: 'Paket coin tidak ditemukan' },
        { status: 404 }
      )
    }

    const merchantRef = `ELLARIA-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase()}`

    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        packageId: coinPackage.id,
        amount: coinPackage.price,
        status: 'PENDING',
        provider: 'TRIPAY',
      },
    })

    paymentId = payment.id

    try {
      const result = await tripayProvider.createPayment({
        merchantRef,
        amount: Math.round(coinPackage.price),
        method,
        customerName: session.user.username || 'Ellaria User',
        customerEmail: session.user.email || '',
        itemName: coinPackage.name,
        callbackUrl: process.env.TRIPAY_CALLBACK_URL,
        returnUrl: process.env.TRIPAY_RETURN_URL,
      })

      if (!result.providerReference) {
        throw new Error('TriPay tidak mengembalikan reference pembayaran')
      }

      const metadata = {
        merchantRef,
        reference: result.providerReference,
        provider: 'TRIPAY',
        method,
        paymentUrl: result.paymentUrl || null,
        qrImage: result.qrImage || null,
        expiresAt: result.expiresAt || null,
      }

      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          provider: 'TRIPAY',
          providerRef: result.providerReference,
          expiresAt: result.expiresAt
            ? new Date(result.expiresAt)
            : null,
          adminNote: JSON.stringify(metadata),
        },
      })

      return NextResponse.json({
        success: true,
        paymentId: payment.id,
        merchantRef,
        reference: result.providerReference,
        amount: result.amount,
        status: result.status || 'PENDING',
        checkoutUrl: result.paymentUrl || null,
        qrUrl: result.qrImage || null,
        expiredAt: result.expiresAt || null,
      })
    } catch (providerError) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'REJECTED',
          reviewedAt: new Date(),
          adminNote:
            providerError instanceof Error
              ? providerError.message
              : 'Provider payment error',
        },
      })

      throw providerError
    }
  } catch (error) {
    console.error('POST /api/payments error:', error)

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal membuat pembayaran',
        paymentId,
      },
      { status: 500 }
    )
  }
}
