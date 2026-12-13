
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

type TrendingItem = {
  id: string
  title: string
  slug: string
  cover?: string | null
  type?: string
  is18Plus?: boolean
}

export default function Trending({
  items = [],
}: {
  items?: TrendingItem[]
}) {
  return (
    <section className="px-3 py-4 sm:px-4 sm:py-5">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-200/75">
              Pilihan pembaca
            </p>
            <h2 className="text-base font-bold text-white sm:text-xl">
              Trending
            </h2>
            <p className="mt-1 text-[10px] text-white/50 sm:text-[11px]">
              Seri yang sedang banyak dibaca komunitas Ellaria.
            </p>
          </div>

          <Link
            href="/trending"
            className="glass inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.07] px-3 py-2 text-[10px] font-semibold text-white/80 backdrop-blur-xl transition hover:bg-white/[0.14]"
          >
            Lihat Semua <ArrowRight size={12} />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="glass rounded-2xl border border-white/10 bg-white/[0.045] px-3 py-6 text-center backdrop-blur-xl">
            <p className="text-xs font-semibold text-white/80">
              Belum ada komik trending
            </p>
            <p className="mt-1 text-[10px] text-white/45">
              Komik populer akan muncul di sini setelah tersedia.
            </p>
          </div>
        ) : (
          <div className="-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-3 scrollbar-hide sm:-mx-4 sm:gap-4 sm:px-4">
            {items.map((item, index) => (
              <Link
                key={item.id}
                href={`/series/${item.slug}`}
                className="group w-[140px] shrink-0 snap-start sm:w-[165px]"
              >
                <div className="glass relative aspect-[3/5] overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] shadow-[0_10px_30px_rgba(0,0,0,0.16)]">
                  {item.cover ? (
                    <img
                      src={item.cover}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[9px] text-white/40">
                      Cover belum tersedia
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20" />

                  <span className="absolute left-2 top-2 rounded-lg border border-white/20 bg-white/[0.16] px-2 py-1 text-[9px] font-bold text-white shadow-lg backdrop-blur-xl">
                    #{index + 1}
                  </span>

                  {item.is18Plus && (
                    <span className="absolute right-2 top-2 rounded-lg border border-red-300/30 bg-red-500/75 px-2 py-1 text-[8px] font-bold text-white backdrop-blur-xl">
                      18+
                    </span>
                  )}

                  {item.type && (
                    <span className="absolute bottom-2 left-2 rounded-lg border border-white/20 bg-black/35 px-2 py-1 text-[8px] text-white/90 backdrop-blur-xl">
                      {item.type}
                    </span>
                  )}

                  <div className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />
                </div>

                <p className="mt-2 line-clamp-2 text-[11px] font-semibold leading-snug text-white/85 transition group-hover:text-violet-200 sm:text-xs">
                  {item.title}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
