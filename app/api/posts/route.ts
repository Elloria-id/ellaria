
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

const userSelect = {
  id: true,
  username: true,
  displayName: true,
  avatar: true,
  role: true,
  level: true,
}

const createPostSchema = z.object({
  content: z.string().max(5000).optional().nullable(),
  mediaUrls: z.array(z.string().url()).max(10).optional().default([]),
  type: z.enum(['TEXT', 'IMAGE', 'MIXED']).optional(),
  visibility: z.enum(['PUBLIC', 'FOLLOWERS', 'PRIVATE']).optional(),
})

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    const viewerId = session?.user?.id

    const { searchParams } = new URL(req.url)
    const feed = searchParams.get('feed') || 'for-you'
    const limit = Math.min(
      Math.max(Number(searchParams.get('limit')) || 20, 1),
      40
    )

    const [following, blocks] = viewerId
      ? await Promise.all([
          prisma.follow.findMany({
            where: { followerId: viewerId },
            select: { followingId: true },
          }),
          prisma.userBlock.findMany({
            where: {
              OR: [
                { blockerId: viewerId },
                { blockedId: viewerId },
              ],
            },
            select: {
              blockerId: true,
              blockedId: true,
            },
          }),
        ])
      : [[], []]

    const followingIds = following.map((item) => item.followingId)

    const blockedUserIds = viewerId
      ? blocks.map((block) =>
          block.blockerId === viewerId
            ? block.blockedId
            : block.blockerId
        )
      : []

    const visibilityFilter = viewerId
      ? {
          OR: [
            { visibility: 'PUBLIC' as const },
            { userId: viewerId },
            {
              visibility: 'FOLLOWERS' as const,
              userId: { in: followingIds },
            },
          ],
        }
      : { visibility: 'PUBLIC' as const }

    const conditions = [
      { userId: { notIn: blockedUserIds } },
    ]

    if (feed === 'following') {
      conditions.push({ userId: { in: followingIds } })
    }

    const orderBy =
      feed === 'popular'
        ? [
            { likes: { _count: 'desc' as const } },
            { createdAt: 'desc' as const },
          ]
        : [{ createdAt: 'desc' as const }]

    const posts = await prisma.post.findMany({
      where: {
        ...visibilityFilter,
        AND: conditions,
      },
      take: limit,
      orderBy,
      include: {
        user: { select: userSelect },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        ...(viewerId
          ? {
              likes: {
                where: { userId: viewerId },
                select: { id: true },
              },
              bookmarks: {
                where: { userId: viewerId },
                select: { id: true },
              },
            }
          : {}),
      },
    })

    return NextResponse.json({
      success: true,
      posts: posts.map((post) => ({
        ...post,
        isLiked: 'likes' in post ? post.likes.length > 0 : false,
        isBookmarked:
          'bookmarks' in post ? post.bookmarks.length > 0 : false,
      })),
    })
  } catch (error) {
    console.error('GET POSTS ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil postingan' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const data = createPostSchema.parse(body)
    const content = data.content?.trim() || null
    const mediaUrls = data.mediaUrls

    if (!content && mediaUrls.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Isi tulisan atau tambahkan gambar' },
        { status: 400 }
      )
    }

    const type =
      data.type ||
      (content && mediaUrls.length
        ? 'MIXED'
        : mediaUrls.length
          ? 'IMAGE'
          : 'TEXT')

    if (type === 'TEXT' && !content) {
      return NextResponse.json(
        { success: false, message: 'Tulisan tidak boleh kosong' },
        { status: 400 }
      )
    }

    if (type === 'IMAGE' && mediaUrls.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Tambahkan gambar terlebih dahulu' },
        { status: 400 }
      )
    }

    const post = await prisma.post.create({
      data: {
        userId: session.user.id,
        content,
        mediaUrls,
        type,
        visibility: data.visibility || 'PUBLIC',
      },
      include: {
        user: { select: userSelect },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Postingan berhasil dibuat',
        post,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Data postingan tidak valid' },
        { status: 400 }
      )
    }

    console.error('CREATE POST ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal membuat postingan' },
      { status: 500 }
    )
  }
}
