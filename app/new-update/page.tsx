import Link from 'next/link'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function NewUpdatePage() {
  const chapters = await prisma.chapter.findMany({
    where: {
      isPublished: true,
      series: {
        published: true,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 100,
    select: {
      id: true,
      chapterNumber: true,
      title: true,
      createdAt: true,
      series: {
        select: {
          title: true,
          slug: true,
          cover: true,
          type: true,
        },
      },
    },
  })

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070a] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -right-24 top-10 h-64 w-64 rounded-full bg-[#A78BFA]/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A78BFA]/80">
            Ellaria Library
          </p>
          <h1 className="mt-2 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            <span className="h-7 w-1 rounded-full bg-[#A78BFA] shadow-[0_0_12px_rgba(167,139,250,0.6)]" />
            New Update
          </h1>
          <p className="mt-2 text-sm text-white/50">
            Temukan chapter terbaru dari komik favoritmu.
          </p>
        </div>

        {chapters.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#090f18]/90 p-10 text-center shadow-xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A78BFA]/20 bg-[#A78BFA]/10 text-lg text-[#A78BFA]">
              ✦
            </div>
            <h2 className="font-semibold text-white">
              Belum ada update terbaru
            </h2>
            <p className="mt-2 text-sm text-white/50">
              Chapter baru akan muncul di sini setelah diterbitkan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            {chapters.map((chapter) => (
              <Link
                key={chapter.id}
                href={`/reader/${chapter.series.slug}/${chapter.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090f18] transition duration-300 hover:border-[#A78BFA]/40 hover:bg-[#0c1320] active:scale-[0.99]"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#111827]">
                  <img
                    src={chapter.series.cover || '/images/placeholder-cover.jpg'}
                    alt={chapter.series.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  {chapter.series.type && (
                    <span className="absolute left-2 top-2 rounded-md border border-[#A78BFA]/25 bg-[#05070a]/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA] backdrop-blur-sm">
                      {String(chapter.series.type).replace('_', ' ')}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
                  <div>
                    <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-white transition-colors group-hover:text-[#A78BFA]">
                      {chapter.series.title}
                    </h2>

                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/20 bg-[#A78BFA]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#A78BFA]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
                      Chapter {chapter.chapterNumber}
                    </p>

                    {chapter.title && (
                      <p className="mt-1.5 truncate text-xs text-white/50">
                        {chapter.title}
                      </p>
                    )}
                  </div>

                  <p className="mt-3 border-t border-white/[0.06] pt-2 text-[10px] text-white/40">
                    {new Date(chapter.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
