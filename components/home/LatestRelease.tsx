
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

type LatestItem = {
  id: string
  title: string
  slug: string
  cover?: string | null
  chapter?: number
  chapterId?: string | null
  type?: string
}

export default function LatestRelease({
  items = [],
}: {
  items?: LatestItem[]
}) {
  return (
    <section className="px-3 py-6 sm:px-4">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-violet-300/70">
              Chapter terbaru
            </p>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              New Update
            </h2>
            <p className="mt-1 text-[11px] text-white/45">
              Ikuti rilisan terbaru dari seri yang tersedia.
            </p>
          </div>

          <Link
            href="/new-update"
            className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-violet-300 hover:text-violet-200"
          >
            Lihat Semua <ArrowRight size={13} />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#292039]/60 px-4 py-7 text-center">
            <p className="text-xs font-semibold text-white/75">
              Belum ada update terbaru
            </p>
            <p className="mt-1 text-[11px] text-white/40">
              Chapter baru akan muncul di sini setelah diterbitkan.
            </p>
          </div>
        ) : (
          <div className="-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-3 scrollbar-hide sm:-mx-4 sm:px-4">
            {items.map((item) => {
              const href = item.chapterId
                ? `/reader/${item.slug}/${item.chapterId}`
                : `/series/${item.slug}`

              return (
                <Link
                  key={item.id}
                  href={href}
                  className="group w-[132px] shrink-0 snap-start sm:w-[150px]"
                >
                  <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-white/10 bg-[#292039]">
                    {item.cover ? (
                      <img
                        src={item.cover}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-white/35">
                        Cover belum tersedia
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#171321] via-transparent to-black/10" />

                    {item.type && (
                      <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-black/40 px-2 py-1 text-[9px] text-white/80">
                        {item.type}
                      </span>
                    )}

                    {item.chapter !== undefined && (
                      <span className="absolute bottom-2 left-2 rounded-md bg-violet-400 px-2 py-1 text-[10px] font-semibold text-[#171321]">
                        Chapter {item.chapter}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs font-semibold text-white/85 group-hover:text-violet-200">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[10px] leading-relaxed text-white/40">
                    Chapter terbaru telah tersedia.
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
