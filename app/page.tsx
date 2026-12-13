
import Announcement from '@/components/home/Announcement'
import Banner from '@/components/home/Banner'
import RankingPodium from '@/components/home/RankingPodium'
import Community from '@/components/home/Community'
import Trending from '@/components/home/Trending'
import NewSeries from '@/components/home/NewSeries'
import LatestRelease from '@/components/home/LatestRelease'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

async function getHomeData() {
  try {
    const [
      banners,
      trendingSeries,
      newSeries,
      latestChapters,
    ] = await Promise.all([
      prisma.banner.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
        take: 10,
      }),

      prisma.series.findMany({
        where: { published: true },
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

      prisma.series.findMany({
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          title: true,
          slug: true,
          cover: true,
          type: true,
          description: true,
        },
      }),

      prisma.chapter.findMany({
        where: {
          isPublished: true,
          series: { published: true },
        },
        orderBy: { createdAt: 'desc' },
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
    ])

    return {
      banners,
      trendingSeries,
      newSeries,
      latestChapters,
    }
  } catch (error) {
    console.error('HOME DATA ERROR:', error)

    return {
      banners: [],
      trendingSeries: [],
      newSeries: [],
      latestChapters: [],
    }
  }
}

export default async function HomePage() {
  const data = await getHomeData()

  const trendingItems = data.trendingSeries.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    cover: item.cover || null,
    type: String(item.type),
  }))

  const newSeriesItems = data.newSeries.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    cover: item.cover || null,
    type: String(item.type),
    description: item.description || null,
  }))

  const latestItems = data.latestChapters.map((chapter) => ({
    id: chapter.id,
    chapterId: chapter.id,
    title: chapter.series.title,
    slug: chapter.series.slug,
    cover: chapter.series.cover || null,
    chapter: chapter.chapterNumber,
    type: String(chapter.series.type),
  }))

  return (
    <div className="min-h-screen bg-[#171321] text-white">
      <Announcement />

      <Banner
        items={data.banners.map((item) => ({
          id: item.id,
          title: item.title ?? '',
          image: item.image,
          link: item.link ?? undefined,
        }))}
      />

      <RankingPodium />
      <Community />
      <Trending items={trendingItems} />
      <NewSeries items={newSeriesItems} />
      <LatestRelease items={latestItems} />
    </div>
  )
}
