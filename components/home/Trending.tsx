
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
            <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-300/70">
              Pilihan pembaca
            </p>
            <h2 className="text-base font-bold text-white sm:text-xl">
              Trending
            </h2>
            <p className="mt-1 text-[10px] text-white/45 sm:text-[11px]">
              Seri yang sedang banyak dibaca komunitas Ellaria.
            </p>
          </div>

          <Link
            href="/trending"
            className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-violet-300 hover:text-violet-200"
          >
            Lihat Semua <ArrowRight size={12} />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#292039]/60 px-3 py-5 text-center">
            <p className="text-xs font-semibold text-white/75">
              Belum ada komik trending
            </p>
            <p className="mt-1 text-[10px] text-white/40">
              Komik populer akan muncul di sini setelah tersedia.
            </p>
          </div>
        ) : (
          <div className="-mx-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-2 scrollbar-hide sm:-mx-4 sm:gap-3 sm:px-4 sm:pb-3">
            {items.map((item, index) => (
              <Link
                key={item.id}
                href={`/series/${item.slug}`}
                className="group w-[120px] shrink-0 snap-start sm:w-[150px]"
              >
                <div className="relative aspect-[3/5] overflow-hidden rounded-lg border border-white/10 bg-[#292039] sm:rounded-xl">
                  {item.cover ? (
                    <img
                      src={item.cover}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[9px] text-white/35">
                      Cover belum tersedia
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#171321] via-transparent to-black/20" />

                  <span className="absolute left-1.5 top-1.5 rounded bg-[#171321]/80 px-1.5 py-1 text-[9px] font-bold text-violet-200 sm:left-2 sm:top-2 sm:px-2 sm:text-[10px]">
                    #{index + 1}
                  </span>

                  {item.is18Plus && (
                    <span className="absolute right-1.5 top-1.5 rounded bg-red-600 px-1.5 py-1 text-[8px] font-bold text-white sm:right-2 sm:top-2 sm:px-2 sm:text-[9px]">
                      18+
                    </span>
                  )}

                  {item.type && (
                    <span className="absolute bottom-1.5 left-1.5 rounded border border-white/15 bg-black/50 px-1.5 py-1 text-[8px] text-white/85 sm:bottom-2 sm:left-2 sm:px-2 sm:text-[9px]">
                      {item.type}
                    </span>
                  )}
                </div>

                <p className="mt-1.5 line-clamp-2 text-[11px] font-semibold leading-snug text-white/85 group-hover:text-violet-200 sm:mt-2 sm:text-xs">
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
