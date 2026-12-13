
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
  is18Plus?: boolean
}

export default function LatestRelease({
  items = [],
}: {
  items?: LatestItem[]
}) {
  return (
    <section className="px-3 py-4 sm:px-4 sm:py-5">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-violet-300/70">
              Chapter terbaru
            </p>
            <h2 className="text-base font-bold text-white sm:text-lg">
              New Update
            </h2>
          </div>

          <Link
            href="/new-update"
            className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-violet-300 hover:text-violet-200"
          >
            Lihat Semua <ArrowRight size={12} />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#292039]/60 px-3 py-5 text-center">
            <p className="text-xs font-semibold text-white/75">
              Belum ada update terbaru
            </p>
            <p className="mt-1 text-[10px] text-white/40">
              Chapter baru akan muncul setelah diterbitkan.
            </p>
          </div>
        ) : (
          <div className="-mx-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-2 scrollbar-hide sm:-mx-4 sm:px-4">
            {items.map((item) => {
              const href = item.chapterId
                ? `/reader/${item.slug}/${item.chapterId}`
                : `/series/${item.slug}`

              return (
                <Link
                  key={item.id}
                  href={href}
                  className="group w-[112px] shrink-0 snap-start sm:w-[126px]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-white/10 bg-[#292039]">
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

                    <div className="absolute inset-0 bg-gradient-to-t from-[#171321]/90 via-transparent to-black/10" />

                    {item.type && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[8px] text-white/85">
                        {item.type}
                      </span>
                    )}

                    {item.is18Plus && (
                      <span className="absolute right-1.5 top-1.5 rounded bg-red-600 px-1.5 py-0.5 text-[8px] font-bold text-white">
                        18+
                      </span>
                    )}

                    {item.chapter !== undefined && (
                      <span className="absolute bottom-1.5 left-1.5 rounded bg-violet-400 px-1.5 py-1 text-[9px] font-semibold text-[#171321]">
                        Chapter {item.chapter}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-[11px] font-semibold leading-snug text-white/85 group-hover:text-violet-200">
                    {item.title}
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
