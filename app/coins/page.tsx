
'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Coins,
  RefreshCw,
  ArrowLeft,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react'

type CoinPackage = {
  id: string
  name: string
  description: string | null
  coins: number
  price: number
}

type PaymentResult = {
  paymentId: string
  amount: number
  status: string
  checkoutUrl: string | null
  qrUrl: string | null
  expiredAt: string | null
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatCoins(value: number) {
  return value.toLocaleString('id-ID')
}

export default function CoinsPage() {
  const [packages, setPackages] = useState<CoinPackage[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [payment, setPayment] = useState<PaymentResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const loadPackages = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch('/api/coins/packages', {
        cache: 'no-store',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal mengambil paket koin.'
        )
      }

      const data = Array.isArray(result.data)
        ? result.data
        : []

      setPackages(data)
      setSelectedId((current) =>
        data.some((item: CoinPackage) => item.id === current)
          ? current
          : data[0]?.id || ''
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPackages()
  }, [loadPackages])

  async function createPayment() {
    if (!selectedId || creating) return

    try {
      setCreating(true)
      setError('')
      setPayment(null)

      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageId: selectedId,
          method: 'QRIS2',
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal membuat pembayaran.'
        )
      }

      const nextPayment: PaymentResult = {
        paymentId: result.paymentId,
        amount: result.amount,
        status: result.status || 'PENDING',
        checkoutUrl: result.checkoutUrl || null,
        qrUrl: result.qrUrl || null,
        expiredAt: result.expiredAt || null,
      }

      setPayment(nextPayment)

      if (nextPayment.checkoutUrl) {
        window.location.assign(nextPayment.checkoutUrl)
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Pembayaran gagal dibuat.'
      )
    } finally {
      setCreating(false)
    }
  }

  const selectedPackage = packages.find(
    (item) => item.id === selectedId
  )

  return (
    <main className="min-h-screen bg-[#080B11] px-4 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/shop"
          className="mb-7 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Shop
        </Link>

        <header className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Coins className="h-6 w-6" />
          </div>

          <h1 className="text-3xl font-bold">
            Ellaria Coin
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-white/50">
            Pilih paket koin untuk membuka chapter premium
            dan menikmati fitur Ellaria lainnya.
          </p>
        </header>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {payment ? (
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-5 flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-400" />
              <div>
                <h2 className="font-semibold">
                  Pembayaran berhasil dibuat
                </h2>
                <p className="text-xs text-white/40">
                  Selesaikan pembayaran melalui halaman provider.
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-xl bg-black/20 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-white/50">ID Pembayaran</span>
                <span className="break-all text-right">
                  {payment.paymentId}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-white/50">Nominal</span>
                <strong>{formatRupiah(payment.amount)}</strong>
              </div>

              <div className="flex justify-between">
                <span className="text-white/50">Status</span>
                <span className="text-amber-300">
                  {payment.status}
                </span>
              </div>
            </div>

            {payment.qrUrl && (
              <div className="mt-5 flex flex-col items-center rounded-xl bg-white p-5">
                <img
                  src={payment.qrUrl}
                  alt="QR pembayaran"
                  className="h-64 w-64 max-w-full object-contain"
                />
                <p className="mt-3 text-sm text-gray-600">
                  Pindai QR untuk melakukan pembayaran.
                </p>
              </div>
            )}

            {payment.checkoutUrl && (
              <a
                href={payment.checkoutUrl}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 font-semibold text-white transition hover:bg-violet-400"
              >
                Buka Halaman Pembayaran
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            {!payment.qrUrl && !payment.checkoutUrl && (
              <p className="mt-5 rounded-xl bg-amber-500/10 p-4 text-sm text-amber-200">
                Informasi pembayaran belum tersedia. Silakan
                periksa status pembayaran atau hubungi admin.
              </p>
            )}

            <button
              type="button"
              onClick={() => setPayment(null)}
              className="mt-4 w-full rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 transition hover:bg-white/5"
            >
              Kembali ke Paket
            </button>
          </section>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">
                Pilih Paket Koin
              </h2>

              <button
                type="button"
                onClick={loadPackages}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60 hover:bg-white/5 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    loading ? 'animate-spin' : ''
                  }`}
                />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 p-12 text-white/50">
                <RefreshCw className="h-7 w-7 animate-spin" />
                <p className="text-sm">Memuat paket koin...</p>
              </div>
            ) : packages.length === 0 ? (
              <div className="rounded-2xl border border-white/10 p-10 text-center">
                <Coins className="mx-auto mb-3 h-9 w-9 text-white/30" />
                <h3 className="font-semibold">
                  Belum Ada Paket Koin
                </h3>
                <p className="mt-2 text-sm text-white/40">
                  Paket koin belum tersedia saat ini.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {packages.map((item) => {
                    const selected = selectedId === item.id

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`rounded-2xl border p-5 text-left transition ${
                          selected
                            ? 'border-violet-400 bg-violet-500/10'
                            : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                            <Coins className="h-5 w-5" />
                          </div>

                          {selected && (
                            <CheckCircle2 className="h-5 w-5 text-violet-300" />
                          )}
                        </div>

                        <h3 className="font-semibold">
                          {item.name}
                        </h3>

                        <p className="mt-2 text-2xl font-bold">
                          {formatCoins(item.coins)}
                          <span className="ml-1 text-sm font-medium text-violet-300">
                            Coin
                          </span>
                        </p>

                        {item.description && (
                          <p className="mt-2 min-h-10 text-xs leading-5 text-white/40">
                            {item.description}
                          </p>
                        )}

                        <div className="mt-4 border-t border-white/10 pt-4">
                          <p className="text-sm font-semibold text-violet-300">
                            {formatRupiah(item.price)}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-violet-300" />
                    <h3 className="font-semibold">
                      Ringkasan Pembelian
                    </h3>
                  </div>

                  {selectedPackage ? (
                    <div className="mb-5 flex items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium">
                          {selectedPackage.name}
                        </p>
                        <p className="mt-1 text-white/40">
                          {formatCoins(selectedPackage.coins)} Coin
                        </p>
                      </div>

                      <strong className="text-violet-300">
                        {formatRupiah(selectedPackage.price)}
                      </strong>
                    </div>
                  ) : (
                    <p className="mb-5 text-sm text-white/40">
                      Pilih paket terlebih dahulu.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={createPayment}
                    disabled={!selectedId || creating}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creating ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Membuat Pembayaran...
                      </>
                    ) : (
                      'Lanjutkan Pembayaran'
                    )}
                  </button>

                  <p className="mt-3 text-center text-xs text-white/30">
                    Pastikan paket dan nominal sudah benar.
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  )
}
    
