
'use client'

import { useCallback, useEffect, useState } from 'react'

type Payment = {
  id: string
  status: string
  amount: number
  createdAt: string
  proofImage?: string | null
  provider?: string | null
  providerRef?: string | null
  adminNote?: string | null
  user?: {
    id: string
    username: string
    email: string
  }
  package?: {
    id: string
    name: string
    coins: number
    price?: number
  }
}

function getProofUrl(value?: string | null): string | null {
  if (!value) return null

  const key = value.trim()

  if (
    !key.startsWith('proofs/') ||
    key.split('/').some(
      part =>
        !part ||
        part === '.' ||
        part === '..' ||
        part.includes('\\')
    )
  ) {
    return null
  }

  return `/api/storage/${key
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [notes, setNotes] = useState<Record<string, string>>({})

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch('/api/admin/payments', {
        cache: 'no-store',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal mengambil pembayaran'
        )
      }

      setPayments(result.data || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPayments()
  }, [loadPayments])

  async function processPayment(
    payment: Payment,
    action: 'APPROVE' | 'REJECT'
  ) {
    if (
      action === 'APPROVE' &&
      (!payment.proofImage || !getProofUrl(payment.proofImage))
    ) {
      setError('Bukti pembayaran belum tersedia atau tidak valid.')
      return
    }

    const confirmation =
      action === 'APPROVE'
        ? `Setujui pembayaran ${payment.user?.username || 'pengguna'} dan tambahkan ${payment.package?.coins || 0} koin?`
        : `Tolak pembayaran ${payment.user?.username || 'pengguna'}?`

    if (!window.confirm(confirmation)) return

    try {
      setProcessingId(payment.id)
      setError('')
      setMessage('')

      const response = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentId: payment.id,
          action,
          adminNote: notes[payment.id] || '',
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal memproses pembayaran'
        )
      }

      setMessage(
        result.message || 'Pembayaran berhasil diproses'
      )

      await loadPayments()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan'
      )
    } finally {
      setProcessingId('')
    }
  }

  function statusStyle(status: string) {
    switch (status) {
      case 'PAID':
        return 'bg-emerald-500/10 text-emerald-400'
      case 'REJECTED':
        return 'bg-red-500/10 text-red-400'
      case 'PENDING':
        return 'bg-amber-500/10 text-amber-400'
      case 'EXPIRED':
        return 'bg-gray-500/10 text-gray-400'
      default:
        return 'bg-white/5 text-gray-400'
    }
  }

  return (
    <main className="min-h-screen bg-[#05070a] px-4 py-6 text-white md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              Admin Payments
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Pantau dan kelola transaksi pembayaran Ellaria.
            </p>
          </div>

          <button
            onClick={loadPayments}
            disabled={loading || !!processingId}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm transition hover:bg-white/10 disabled:opacity-50"
          >
            {loading ? 'Memuat...' : 'Refresh'}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {message}
          </div>
        )}

        <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            {
              label: 'Total',
              value: payments.length,
            },
            {
              label: 'Menunggu',
              value: payments.filter(
                p => p.status === 'PENDING'
              ).length,
            },
            {
              label: 'Disetujui',
              value: payments.filter(
                p => p.status === 'PAID'
              ).length,
            },
            {
              label: 'Ditolak',
              value: payments.filter(
                p => p.status === 'REJECTED'
              ).length,
            },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <p className="text-xs text-gray-400">
                {item.label}
              </p>
              <p className="mt-1 text-2xl font-bold">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          {loading ? (
            <div className="p-10 text-center text-gray-400">
              Memuat pembayaran...
            </div>
          ) : payments.length === 0 ? (
            <div className="p-10 text-center text-gray-400">
              Belum ada transaksi.
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {payments.map(payment => {
                const proofUrl = getProofUrl(payment.proofImage)
                const hasProof = !!proofUrl
                const isManual = payment.provider === 'manual'

                return (
                  <article
                    key={payment.id}
                    className="space-y-4 p-4 md:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                      <div className="min-w-0">
                        <p className="font-semibold">
                          @{payment.user?.username || 'Unknown User'}
                        </p>

                        <p className="text-xs text-gray-500">
                          {payment.user?.email || '-'}
                        </p>

                        <p className="mt-2 text-xs text-gray-500">
                          {new Date(payment.createdAt).toLocaleString('id-ID')}
                        </p>

                        <p className="mt-2 text-sm text-gray-300">
                          Paket: {payment.package?.name || 'Tidak diketahui'}
                        </p>

                        <p className="text-sm text-gray-400">
                          {payment.package?.coins || 0} koin
                        </p>

                        {payment.provider && (
                          <p className="mt-1 text-xs text-gray-500">
                            Metode: {payment.provider}
                          </p>
                        )}

                        {payment.providerRef && (
                          <p className="mt-1 break-all text-xs text-gray-500">
                            Referensi: {payment.providerRef}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <p className="font-semibold">
                          Rp {Number(payment.amount || 0).toLocaleString('id-ID')}
                        </p>

                        <span
                          className={`rounded-lg px-3 py-2 text-xs ${statusStyle(payment.status)}`}
                        >
                          {payment.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-400">
                        Bukti pembayaran
                      </p>

                      {proofUrl ? (
                        <a
                          href={proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block"
                        >
                          <img
                            src={proofUrl}
                            alt="Bukti pembayaran"
                            loading="lazy"
                            className="max-h-64 max-w-full rounded-xl border border-white/10 object-contain"
                          />
                        </a>
                      ) : (
                        <p className="text-sm text-gray-500">
                          Belum ada bukti pembayaran.
                        </p>
                      )}
                    </div>

                    {payment.adminNote && (
                      <p className="rounded-lg bg-white/5 p-3 text-sm text-gray-400">
                        Catatan admin: {payment.adminNote}
                      </p>
                    )}

                    {payment.status === 'PENDING' && (
                      <div className="space-y-3 border-t border-white/10 pt-4">
                        <textarea
                          value={notes[payment.id] || ''}
                          onChange={event =>
                            setNotes(previous => ({
                              ...previous,
                              [payment.id]: event.target.value,
                            }))
                          }
                          maxLength={500}
                          rows={2}
                          placeholder="Catatan admin (opsional)..."
                          className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm outline-none focus:border-white/30"
                        />

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              processPayment(payment, 'APPROVE')
                            }
                            disabled={
                              !!processingId ||
                              !isManual ||
                              !hasProof
                            }
                            title={
                              !isManual
                                ? 'Pembayaran ini bukan pembayaran manual'
                                : !hasProof
                                  ? 'Unggah bukti pembayaran terlebih dahulu'
                                  : 'Setujui pembayaran'
                            }
                            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {processingId === payment.id
                              ? 'Memproses...'
                              : 'Setujui Pembayaran'}
                          </button>

                          <button
                            onClick={() =>
                              processPayment(payment, 'REJECT')
                            }
                            disabled={!!processingId || !isManual}
                            className="rounded-xl bg-red-600/80 px-4 py-2 text-sm font-medium transition hover:bg-red-500 disabled:opacity-50"
                          >
                            Tolak Pembayaran
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
    
