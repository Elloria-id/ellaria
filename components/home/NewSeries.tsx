
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

type SeriesItem = {
  id: string
  title: string
  slug: string
  cover?: string | null
  type?: string
  description?: string | null
  is18Plus?: boolean
}

export default function NewSeries({
  items = [],
}: {
  items?: SeriesItem[]
}) {
  return (
    <section className="px-3 py-4 sm:px-4 sm:py-5">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#E8C477]/70">
              Temukan cerita baru
            </p>
            <h2 className="text-base font-bold text-white sm:text-lg">
              New Series
            </h2>
          </div>

          <Link
            href="/new-series"
            className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-violet-300 hover:text-violet-200"
          >
            Lihat Semua <ArrowRight size={12} />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#292039]/60 px-3 py-5 text-center">
            <p className="text-xs font-semibold text-white/75">
              Belum ada seri baru
            </p>
            <p className="mt-1 text-[10px] text-white/40">
              Seri yang baru diterbitkan akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 scrollbar-hide sm:-mx-4 sm:gap-4 sm:px-4">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/series/${item.slug}`}
                className="group w-[140px] shrink-0 snap-start sm:w-[160px]"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/10 bg-[#292039]">
                  {item.cover ? (
                    <img
                      src={item.cover}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] text-white/35">
                      Cover belum tersedia
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#171321]/90 via-transparent to-black/10" />

                  <span className="absolute left-2 top-2 rounded-md bg-[#E8C477] px-2 py-1 text-[9px] font-bold text-[#171321]">
                    NEW
                  </span>

                  {item.is18Plus && (
                    <span className="absolute right-2 top-2 rounded-md bg-red-600 px-2 py-1 text-[9px] font-bold text-white">
                      18+
                    </span>
                  )}

                  {item.type && (
                    <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-[9px] font-medium text-white/90">
                      {item.type}
                    </span>
                  )}
                </div>

                <p className="mt-2 line-clamp-2 text-xs font-semibold leading-snug text-white/85 group-hover:text-violet-200">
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
