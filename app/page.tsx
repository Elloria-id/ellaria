
import { unstable_cache } from 'next/cache'

import Announcement from '@/components/home/Announcement'
import Banner from '@/components/home/Banner'
import RankingPodium from '@/components/home/RankingPodium'
import Community from '@/components/home/Community'
import Trending from '@/components/home/Trending'
import NewSeries from '@/components/home/NewSeries'
import LatestRelease from '@/components/home/LatestRelease'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

const getCachedHomeData = unstable_cache(
  async () => {
    const [trendingSeries, newSeries, latestChapters] = await Promise.all([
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
          is18Plus: true,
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
          is18Plus: true,
        },
      }),

      prisma.chapter.findMany({
        where: {
          isPublished: true,
          series: { published: true },
        },
        orderBy: { createdAt: 'desc' },
        distinct: ['seriesId'],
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
              is18Plus: true,
            },
          },
        },
      }),
    ])

    return {
      trendingSeries,
      newSeries,
      latestChapters,
    }
  },
  ['ellaria-home-data-v1'],
  {
    revalidate: 60,
  }
)

async function getHomeData() {
  try {
    return await getCachedHomeData()
  } catch (error) {
    console.error('HOME DATA ERROR:', error)

    return {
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
    is18Plus: item.is18Plus,
  }))

  const newSeriesItems = data.newSeries.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    cover: item.cover || null,
    type: String(item.type),
    description: item.description || null,
    is18Plus: item.is18Plus,
  }))

  const latestItems = data.latestChapters.map((chapter) => ({
    id: chapter.series.id,
    chapterId: chapter.id,
    title: chapter.series.title,
    slug: chapter.series.slug,
    cover: chapter.series.cover || null,
    chapter: chapter.chapterNumber,
    type: String(chapter.series.type),
    is18Plus: chapter.series.is18Plus,
  }))

  return (
    <main className="relative z-[1] min-h-screen text-white">
      <Announcement />
      <Banner />
      <RankingPodium />
      <Community />
      <Trending items={trendingItems} />
      <NewSeries items={newSeriesItems} />
      <LatestRelease items={latestItems} />
    </main>
  )
}
    
