
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Trophy } from 'lucide-react'

type Entry = {
  rank: number
  score: number
  user: {
    id: string
    username: string
    avatar?: string | null
    level?: number
  }
}

const categories = [
  { id: 'reader', label: 'Pembaca', active: true },
  { id: 'translator', label: 'Translator', active: false },
  { id: 'donator', label: 'Donatur', active: false },
  { id: 'community', label: 'Komunitas', active: false },
]

export default function RankingPodium() {
  const [category, setCategory] = useState('reader')
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function loadRanking() {
      setLoading(true)

      try {
        const response = await fetch(
          `/api/leaderboard?category=${category}&limit=3`,
          {
            cache: 'no-store',
            signal: controller.signal,
          }
        )

        const result = await response.json()

        if (response.ok && result.success) {
          setEntries(result.data.entries || [])
        } else {
          setEntries([])
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name === 'AbortError'
        ) {
          return
        }

        setEntries([])
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadRanking()

    return () => controller.abort()
  }, [category])

  const ordered = [entries[1], entries[0], entries[2]]

  return (
    <section className="px-3 py-6 sm:px-4">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-yellow-200/60">
              Ellaria leaderboard
            </p>

            <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
              Ranking
            </h2>

            <p className="mt-1 text-[11px] text-white/45">
              Pengguna dengan pencapaian tertinggi.
            </p>
          </div>

          <Link
            href="/leaderboard"
            className="rounded-lg border border-violet-300/20 bg-violet-400/10 px-3 py-2 text-[11px] font-semibold text-violet-200 transition hover:bg-violet-400/20"
          >
            Lihat detail ranking
          </Link>
        </div>

        <div className="-mx-3 mb-5 flex gap-2 overflow-x-auto px-3 pb-1 scrollbar-hide">
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!item.active}
              onClick={() => setCategory(item.id)}
              className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-medium transition ${
                category === item.id
                  ? 'bg-violet-400/20 text-violet-200'
                  : item.active
                    ? 'border border-white/10 bg-white/[0.03] text-white/50'
                    : 'cursor-not-allowed border border-white/5 bg-white/[0.02] text-white/25'
              }`}
            >
              {item.label}
              {!item.active && (
                <span className="ml-1 text-[9px] text-white/25">
                  Segera hadir
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-xl border border-white/10 bg-[#292039]/60 p-8 text-center text-xs text-white/45">
            Memuat ranking...
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#292039]/60 p-8 text-center">
            <Trophy
              className="mx-auto mb-2 text-yellow-200/60"
              size={24}
            />

            <p className="text-xs font-semibold text-white/75">
              Ranking belum tersedia
            </p>

            <p className="mt-1 text-[11px] text-white/40">
              Data peringkat akan muncul setelah tersedia.
            </p>
          </div>
        ) : (
          <div className="flex items-end justify-center gap-2 sm:gap-5">
            {ordered.map((entry, index) => {
              if (!entry) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="w-1/3"
                  />
                )
              }

              const isFirst = entry.rank === 1

              return (
                <Link
                  key={entry.user.id}
                  href={`/profile/${encodeURIComponent(entry.user.username)}`}
                  className={`flex w-1/3 max-w-[170px] flex-col items-center rounded-xl border px-2 pb-4 pt-4 text-center transition hover:bg-white/[0.04] ${
                    isFirst
                      ? 'min-h-[190px] border-yellow-200/30 bg-yellow-200/[0.06]'
                      : 'min-h-[160px] border-white/10 bg-[#292039]/70'
                  }`}
                >
                  <Trophy
                    size={isFirst ? 23 : 18}
                    className={
                      isFirst
                        ? 'mb-2 text-yellow-200'
                        : 'mb-2 text-white/50'
                    }
                  />

                  <span className="mb-2 text-[10px] font-bold text-white/60">
                    TOP {entry.rank}
                  </span>

                  <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-xl border-2 border-violet-300/40 bg-violet-400/10 p-1">
                    <div className="h-full w-full overflow-hidden rounded-full bg-white/10">
                      {entry.user.avatar ? (
                        <img
                          src={entry.user.avatar}
                          alt={entry.user.username}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-white/50">
                          {entry.user.username?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="w-full truncate text-xs font-semibold text-white">
                    {entry.user.username}
                  </p>

                  <p className="mt-1 text-[10px] text-white/45">
                    Level {entry.user.level ?? 1}
                  </p>

                  <p className="mt-2 text-[10px] font-semibold text-violet-200">
                    {entry.score.toLocaleString('id-ID')} XP
                  </p>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
