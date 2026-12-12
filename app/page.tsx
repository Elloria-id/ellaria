import Announcement from '@/components/home/Announcement'
import Banner from '@/components/home/Banner'
import ContinueReading from '@/components/home/ContinueReading'
import Trending from '@/components/home/Trending'
import LatestRelease from '@/components/home/LatestRelease'
import GenreSection from '@/components/home/GenreSection'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

async function getHomeData() {
  try {
    const [banners, trendingSeries, latestChapters, genres] =
      await Promise.all([
        prisma.banner.findMany({
          where: {
            isActive: true,
          },
          orderBy: {
            order: 'asc',
          },
          take: 10,
        }),

        prisma.series.findMany({
          where: {
            published: true,
          },
          orderBy: [
            { readingCount: 'desc' },
            { views: 'desc' },
          ],
          take: 10,
          select: {
            id: true,
            title: true,
            slug: true,
            cover: true,
            type: true,
          },
        }),

        prisma.chapter.findMany({
          where: {
            isPublished: true,
            series: {
              published: true,
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 12,
          select: {
            id: true,
            chapterNumber: true,
            series: {
              select: {
                id: true,
                title: true,
                slug: true,
                cover: true,
                type: true,
              },
            },
          },
        }),

        prisma.genre.findMany({
          orderBy: {
            name: 'asc',
          },
          take: 100,
        }),
      ])

    return {
      banners,
      trendingSeries,
      latestChapters,
      genres,
    }
  } catch (error) {
    console.error(
      'HOME DATA ERROR:',
      error
    )

    return {
      banners: [],
      trendingSeries: [],
      latestChapters: [],
      genres: [],
    }
  }
}

export default async function HomePage() {
  const data = await getHomeData()

  const trendingItems = data.trendingSeries.map(item => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    cover: item.cover || null,
    type: String(item.type),
  }))

  const latestItems = data.latestChapters.map(chapter => ({
    id: chapter.id,
    chapterId: chapter.id,
    title: chapter.series.title,
    slug: chapter.series.slug,
    cover: chapter.series.cover || null,
    chapter: chapter.chapterNumber,
    type: String(chapter.series.type),
  }))

  return (
    <main className="min-h-screen bg-[#05070a] text-white">

      <Announcement />

      <Banner
        items={data.banners.map(item => ({
          id: item.id,
          title: item.title ?? '',
          image: item.image,
          link: item.link ?? undefined,
        }))}
      />

      <ContinueReading />

      <Trending items={trendingItems} />

      <LatestRelease items={latestItems} />

      <GenreSection
        genres={data.genres.map(item => ({
          id: item.id,
          name: item.name,
          slug: item.slug,
        }))}
      />

    </main>
  )
}
