
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/db/prisma'
import type { SeriesStatus, SeriesType } from '@prisma/client'
import BookmarkButton from '@/components/series/BookmarkButton'
import ReportSeriesButton from '@/components/series/ReportSeriesButton'
import {
  Bookmark,
  BookOpen,
  ChevronRight,
  Eye,
  Lock,
  Play,
  Star,
} from 'lucide-react'

type SeriesPageProps = {
  params: {
    slug: string
  }
}

function getStatusLabel(status: SeriesStatus) {
  switch (status) {
    case 'ONGOING':
      return 'Ongoing'
    case 'COMPLETED':
      return 'Completed'
    case 'HIATUS':
      return 'Hiatus'
    default:
      return status
  }
}

function getTypeLabel(type: SeriesType) {
  switch (type) {
    case 'MANGA':
      return 'Manga'
    case 'MANHWA':
      return 'Manhwa'
    case 'MANHUA':
      return 'Manhua'
    case 'NOVEL':
      return 'Novel'
    case 'ONE_SHOT':
      return 'One Shot'
    default:
      return type
  }
}

function formatNumber(value: number) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
  return String(value)
}

export default async function SeriesPage({ params }: SeriesPageProps) {
  const series = await prisma.series.findUnique({
    where: {
      slug: params.slug,
      published: true,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      alternativeTitle: true,
      description: true,
      cover: true,
      author: true,
      artist: true,
      status: true,
      type: true,
      rating: true,
      views: true,
      is18Plus: true,
      isPremium: true,
      genres: {
        select: {
          genre: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
      chapters: {
        where: {
          isPublished: true,
        },
        orderBy: {
          chapterNumber: 'desc',
        },
        select: {
          id: true,
          chapterNumber: true,
          title: true,
          isPremium: true,
          views: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          chapters: true,
          bookmarks: true,
        },
      },
    },
  })

  if (!series) notFound()

  const hasChapters = series.chapters.length > 0
  const firstChapter = hasChapters
    ? series.chapters[series.chapters.length - 1]
    : null

  const newChapterLimit = Date.now() - 7 * 24 * 60 * 60 * 1000

  return (
    <main className="min-h-screen bg-[#171321] px-3 py-6 text-white sm:px-5">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1 text-xs text-white/40 transition hover:text-violet-300"
        >
          Ellaria <ChevronRight size={13} /> Comics
        </Link>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-[190px_1fr] sm:gap-7">
          <div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10 bg-[#292039]">
              <img
                src={series.cover || '/images/placeholder-cover.jpg'}
                alt={series.title}
                className="h-full w-full object-cover"
              />

              {series.isPremium && (
                <span className="absolute right-2 top-2 rounded-md bg-[#E8C477] px-2 py-1 text-[10px] font-bold text-[#171321]">
                  Premium
                </span>
              )}

              {series.is18Plus && (
                <span className="absolute left-2 top-2 rounded-md bg-red-500 px-2 py-1 text-[10px] font-bold text-white">
                  18+
                </span>
              )}
            </div>

            <div className="mt-3 space-y-2">
              {firstChapter ? (
                <Link
                  href={`/reader/${series.slug}/${firstChapter.id}`}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#B98AFF] text-xs font-bold text-[#171321] transition hover:bg-[#c9a7ff]"
                >
                  <Play size={15} fill="currentColor" />
                  Mulai Membaca
                </Link>
              ) : (
                <button
                  disabled
                  className="h-10 w-full rounded-lg border border-white/10 bg-white/5 text-xs text-white/30"
                >
                  Belum Ada Chapter
                </button>
              )}

              <BookmarkButton seriesId={series.id} />

              <ReportSeriesButton
                seriesId={series.id}
                seriesTitle={series.title}
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded-md bg-[#B98AFF]/15 px-2 py-1 text-[10px] font-semibold text-[#B98AFF]">
                {getTypeLabel(series.type)}
              </span>
              <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] text-white/60">
                {getStatusLabel(series.status)}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {series.title}
            </h1>

            {series.alternativeTitle && (
              <p className="mt-1 text-xs text-white/40">
                {series.alternativeTitle}
              </p>
            )}

            {series.genres.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {series.genres.map(({ genre }) => (
                  <Link
                    key={genre.id}
                    href={`/search?type=series&genre=${genre.slug}`}
                    className="rounded-full border border-[#B98AFF]/20 bg-[#B98AFF]/10 px-3 py-1 text-[10px] text-[#c9a7ff] transition hover:bg-[#B98AFF]/20"
                  >
                    {genre.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-white/5 bg-[#292039] p-3">
                <Eye size={14} className="mb-2 text-[#B98AFF]" />
                <p className="text-sm font-semibold">
                  {formatNumber(series.views)}
                </p>
                <p className="text-[10px] text-white/40">Views</p>
              </div>

              <div className="rounded-lg border border-white/5 bg-[#292039] p-3">
                <Star size={14} className="mb-2 text-[#E8C477]" />
                <p className="text-sm font-semibold">
                  {series.rating.toFixed(1)}
                </p>
                <p className="text-[10px] text-white/40">Rating</p>
              </div>

              <div className="rounded-lg border border-white/5 bg-[#292039] p-3">
                <BookOpen size={14} className="mb-2 text-[#B98AFF]" />
                <p className="text-sm font-semibold">
                  {series._count.chapters}
                </p>
                <p className="text-[10px] text-white/40">Chapters</p>
              </div>

              <div className="rounded-lg border border-white/5 bg-[#292039] p-3">
                <Bookmark size={14} className="mb-2 text-[#B98AFF]" />
                <p className="text-sm font-semibold">
                  {series._count.bookmarks}
                </p>
                <p className="text-[10px] text-white/40">Bookmarks</p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="mb-2 text-sm font-bold">Sinopsis</h2>
              <p className="whitespace-pre-line text-xs leading-6 text-white/55">
                {series.description || 'Belum ada sinopsis.'}
              </p>

              {(series.author || series.artist) && (
                <div className="mt-4 space-y-1 text-xs text-white/45">
                  {series.author && (
                    <p>
                      Author: <span className="text-white/70">{series.author}</span>
                    </p>
                  )}
                  {series.artist && (
                    <p>
                      Artist: <span className="text-white/70">{series.artist}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mt-9">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Daftar Chapter</h2>
              <p className="mt-1 text-[10px] text-white/40">
                {series._count.chapters} chapter tersedia
              </p>
            </div>
          </div>

          {hasChapters ? (
            <div className="space-y-2">
              {series.chapters.map((chapter) => {
                const isNew =
                  chapter.createdAt.getTime() >= newChapterLimit

                return (
                  <Link
                    key={chapter.id}
                    href={`/reader/${series.slug}/${chapter.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#292039]/70 p-3 transition hover:border-[#B98AFF]/30 hover:bg-[#302543]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold">
                          Chapter {chapter.chapterNumber}
                        </p>

                        {isNew && (
                          <span className="rounded bg-[#E8C477] px-1.5 py-0.5 text-[8px] font-bold text-[#171321]">
                            NEW
                          </span>
                        )}
                      </div>

                      {chapter.title && (
                        <p className="mt-1 truncate text-[10px] text-white/40">
                          {chapter.title}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {chapter.isPremium && (
                        <Lock size={13} className="text-[#E8C477]" />
                      )}
                      <span className="text-[10px] text-white/40">
                        {formatNumber(chapter.views)} views
                      </span>
                      <ChevronRight size={15} className="text-white/30" />
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-white/5 bg-[#292039]/60 px-4 py-10 text-center text-xs text-white/40">
              Belum ada chapter yang dipublikasikan.
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
