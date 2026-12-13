
'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  Gift,
  Package,
  Clock,
  Users,
  CheckCircle2,
  RefreshCw,
  Settings,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react'

type Giveaway = {
  id: string
  postId: string | null
  creatorId: string
  inventoryItemId: string
  claimLimit: number
  status: string
  createdAt: string
  updatedAt: string
  creator: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
    role?: string
    level?: number
  }
  inventoryItem: {
    id: string
    name: string
    description: string | null
    type: string
    itemId: string | null
    value: string | null
    isTransferable: boolean
  }
  post: {
    id: string
    content: string | null
    mediaUrls: string[]
    createdAt: string
    user: {
      id: string
      username: string
      displayName: string | null
      avatar: string | null
    }
    _count: {
      likes: number
      comments: number
    }
  }
  claimCount: number
  selectedCount: number
  isMine: boolean
  isClaimed: boolean
  myClaim: {
    id: string
    status: string
    createdAt: string
  } | null
}

function claimStatusLabel(status: string) {
  switch (status) {
    case 'CLAIMED':
      return 'Klaim diajukan'
    case 'SELECTED':
      return 'Kamu terpilih'
    case 'NOT_SELECTED':
      return 'Tidak terpilih'
    case 'CANCELLED':
      return 'Klaim dibatalkan'
    default:
      return status
  }
}

function giveawayStatusLabel(status: string) {
  switch (status) {
    case 'OPEN':
      return 'Dibuka'
    case 'CLOSED':
      return 'Ditutup'
    case 'CANCELLED':
      return 'Dibatalkan'
    case 'COMPLETED':
      return 'Selesai'
    default:
      return status
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function SharingGiveawayDetailPage() {
  const params = useParams()
  const giveawayId = String(params.id || '')

  const [giveaway, setGiveaway] = useState<Giveaway | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadGiveaway = useCallback(async () => {
    if (!giveawayId) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `/api/sharing/giveaways/${giveawayId}/detail`,
        { cache: 'no-store' }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Gagal memuat detail giveaway.'
        )
      }

      setGiveaway(data.giveaway)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memuat giveaway.'
      )
    } finally {
      setLoading(false)
    }
  }, [giveawayId])

  useEffect(() => {
    loadGiveaway()
  }, [loadGiveaway])

  async function claimGiveaway() {
    if (!giveaway || busy) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `/api/sharing/giveaways/${giveaway.id}/claim`,
        { method: 'POST' }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Gagal mengajukan klaim.'
        )
      }

      setMessage(
        data.message || 'Klaim berhasil diajukan.'
      )

      await loadGiveaway()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal mengajukan klaim.'
      )
    } finally {
      setBusy(false)
    }
  }

  const remaining = giveaway
    ? Math.max(0, giveaway.claimLimit - giveaway.claimCount)
    : 0

  const progress = giveaway
    ? Math.min(
        100,
        (giveaway.claimCount / giveaway.claimLimit) * 100
      )
    : 0

  const canClaim = Boolean(
    giveaway &&
    giveaway.status === 'OPEN' &&
    !giveaway.isMine &&
    !giveaway.isClaimed &&
    remaining > 0
  )

  return (
    <main className="min-h-screen bg-[#111b29] px-4 pb-24 pt-24 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6">
          <Link
            href="/discover/sharing"
            className="mb-4 inline-flex items-center gap-2 text-xs text-sky-300/70 transition hover:text-sky-200"
          >
            <ArrowLeft size={15} />
            Kembali ke Sharing
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-300/10 text-sky-200">
              <Gift size={21} />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-200/60">
                Community sharing
              </p>
              <h1 className="mt-1 text-2xl font-bold">
                Detail Giveaway
              </h1>
            </div>
          </div>
        </header>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-300/15 bg-red-300/[0.07] p-3 text-xs text-red-200">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              onClick={loadGiveaway}
              className="shrink-0 underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {message && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.07] p-3 text-xs text-emerald-200">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
            {message}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
            <div className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
          </div>
        ) : giveaway ? (
          <>
            <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#192638]">
              <div className="flex items-center gap-3 p-4">
                {giveaway.creator.avatar ? (
                  <img
                    src={giveaway.creator.avatar}
                    alt=""
                    className="h-11 w-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-300/10 font-semibold text-sky-200">
                    {(giveaway.creator.displayName ||
                      giveaway.creator.username)
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {giveaway.creator.displayName ||
                      giveaway.creator.username}
                  </p>
                  <p className="text-xs text-white/40">
                    @{giveaway.creator.username}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                    giveaway.status === 'OPEN'
                      ? 'border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-200'
                      : 'border-white/10 bg-white/[0.05] text-white/50'
                  }`}
                >
                  {giveawayStatusLabel(giveaway.status)}
                </span>
              </div>

              {giveaway.post.mediaUrls?.length > 0 ? (
                <div className="space-y-1">
                  {giveaway.post.mediaUrls.map((url, index) => (
                    <img
                      key={`${giveaway.id}-${index}`}
                      src={url}
                      alt={`Media giveaway ${index + 1}`}
                      loading="lazy"
                      className="max-h-[420px] w-full bg-black/20 object-contain"
                    />
                  ))}
                </div>
              ) : null}

              <div className="p-4 sm:p-5">
                {giveaway.post.content ? (
                  <p className="whitespace-pre-wrap text-sm leading-6 text-white/80">
                    {giveaway.post.content}
                  </p>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-white/35">
                    <ImageIcon size={14} />
                    Tidak ada keterangan tambahan.
                  </div>
                )}

                <div className="mt-5 rounded-xl border border-sky-200/10 bg-sky-200/[0.045] p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-200/[0.09] text-sky-200">
                      <Package size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-sky-200/60">
                        Item yang dibagikan
                      </p>
                      <h2 className="mt-1 break-words text-base font-semibold">
                        {giveaway.inventoryItem.name}
                      </h2>

                      <p className="mt-1 text-xs text-white/40">
                        {giveaway.inventoryItem.type}
                      </p>

                      {giveaway.inventoryItem.description && (
                        <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-white/55">
                          {giveaway.inventoryItem.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <section className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-white/55">
                      Jumlah klaim
                    </span>
                    <span className="font-semibold tabular-nums">
                      {giveaway.claimCount}/{giveaway.claimLimit}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-sky-300 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/40">
                    <span>
                      {remaining > 0
                        ? `${remaining} slot klaim tersisa`
                        : 'Slot klaim penuh'}
                    </span>
                    <span>
                      {giveaway.selectedCount} orang terpilih
                    </span>
                  </div>
                </section>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white/[0.035] p-3">
                    <Users
                      size={15}
                      className="mb-2 text-sky-200/60"
                    />
                    <p className="text-lg font-bold tabular-nums">
                      {giveaway.claimCount}
                    </p>
                    <p className="text-[10px] text-white/40">
                      Total klaim
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/[0.035] p-3">
                    <CheckCircle2
                      size={15}
                      className="mb-2 text-emerald-200/60"
                    />
                    <p className="text-lg font-bold tabular-nums">
                      {giveaway.selectedCount}
                    </p>
                    <p className="text-[10px] text-white/40">
                      Penerima terpilih
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-[10px] text-white/35">
                  <Clock size={13} />
                  Dibuat {formatDate(giveaway.createdAt)}
                </div>

                <div className="mt-5 border-t border-white/[0.07] pt-4">
                  {giveaway.isMine ? (
                    <div className="space-y-3">
                      <p className="text-xs leading-5 text-white/45">
                        Ini giveaway milikmu. Kamu bisa melihat daftar
                        pengklaim dan menentukan penerima secara manual.
                      </p>

                      <Link
                        href={`/discover/sharing/${giveaway.id}/manage`}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-300 px-4 py-3 text-xs font-semibold text-slate-950 transition hover:bg-sky-200"
                      >
                        <Settings size={15} />
                        Kelola Giveaway
                      </Link>
                    </div>
                  ) : giveaway.isClaimed ? (
                    <div className="rounded-xl border border-sky-200/15 bg-sky-200/[0.06] p-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-sky-200">
                        <CheckCircle2 size={16} />
                        {claimStatusLabel(
                          giveaway.myClaim?.status || ''
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-white/45">
                        {giveaway.myClaim?.status === 'CLAIMED'
                          ? 'Klaimmu sudah tercatat. Tunggu keputusan pembuat giveaway.'
                          : giveaway.myClaim?.status === 'SELECTED'
                            ? 'Kamu dipilih sebagai penerima. Periksa Riwayat Sharing untuk melihat proses pengiriman.'
                            : 'Status klaimmu dapat dilihat kembali di halaman Riwayat Sharing.'}
                      </p>
                      <Link
                        href="/discover/sharing/history"
                        className="mt-3 inline-flex text-xs font-semibold text-sky-200"
                      >
                        Buka Riwayat Sharing
                      </Link>
                    </div>
                  ) : canClaim ? (
                    <div>
                      <p className="mb-3 text-xs leading-5 text-white/45">
                        Dengan menekan Claim, kamu mengajukan permintaan
                        untuk menerima item ini. Klaim tidak menjamin
                        kamu akan dipilih oleh pembuat giveaway.
                      </p>

                      <button
                        onClick={claimGiveaway}
                        disabled={busy}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-300 px-4 py-3 text-xs font-semibold text-slate-950 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busy ? (
                          <>
                            <RefreshCw
                              size={15}
                              className="animate-spin"
                            />
                            Memproses...
                          </>
                        ) : (
                          <>
                            <Gift size={15} />
                            Claim Giveaway
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/10 bg-white/[0.035] p-3 text-center">
                      <p className="text-xs font-medium text-white/65">
                        {giveaway.status !== 'OPEN'
                          ? `Giveaway ${giveawayStatusLabel(giveaway.status).toLowerCase()}`
                          : 'Slot klaim sudah penuh'}
                      </p>
                      <p className="mt-1 text-[10px] text-white/35">
                        Klaim baru tidak tersedia saat ini.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </article>

            <Link
              href="/discover/sharing/history"
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-xs text-white/55 transition hover:bg-white/[0.05] hover:text-sky-200"
            >
              <Clock size={14} />
              Lihat Riwayat Sharing
            </Link>
          </>
        ) : null}
      </div>
    </main>
  )
}
    
