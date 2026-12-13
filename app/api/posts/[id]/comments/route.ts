
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: { id: string }
}

const userSelect = {
  id: true,
  username: true,
  displayName: true,
  avatar: true,
  role: true,
  level: true,
}

const commentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
  parentId: z.string().cuid().optional().nullable(),
})

async function canAccessPost(postId: string, userId?: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      id: true,
      userId: true,
      visibility: true,
    },
  })

  if (!post) return false

  if (userId && post.userId !== userId) {
    const block = await prisma.userBlock.findFirst({
      where: {
        OR: [
          { blockerId: userId, blockedId: post.userId },
          { blockerId: post.userId, blockedId: userId },
        ],
      },
      select: { id: true },
    })

    if (block) return false
  }

  if (post.visibility === 'PUBLIC') return true
  if (!userId) return false
  if (post.userId === userId) return true
  if (post.visibility === 'PRIVATE') return false

  const follow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: userId,
        followingId: post.userId,
      },
    },
    select: { followerId: true },
  })

  return Boolean(follow)
}

export async function GET(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const allowed = await canAccessPost(params.id, userId)

    if (!allowed) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak tersedia' },
        { status: 404 }
      )
    }

    const { searchParams } = new URL(req.url)
    const limit = Math.min(
      Math.max(Number(searchParams.get('limit')) || 30, 1),
      50
    )

    const comments = await prisma.postComment.findMany({
      where: {
        postId: params.id,
        parentId: null,
      },
      take: limit,
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: userSelect },
        _count: {
          select: {
            likes: true,
            replies: true,
          },
        },
        replies: {
          orderBy: { createdAt: 'asc' },
          take: 30,
          include: {
            user: { select: userSelect },
            _count: {
              select: { likes: true },
            },
            ...(userId
              ? {
                  likes: {
                    where: { userId },
                    select: { id: true },
                  },
                }
              : {}),
          },
        },
        ...(userId
          ? {
              likes: {
                where: { userId },
                select: { id: true },
              },
            }
          : {}),
      },
    })

    return NextResponse.json({
      success: true,
      comments: comments.map((comment) => ({
        ...comment,
        isOwner: Boolean(userId && comment.userId === userId),
        isLiked: 'likes' in comment ? comment.likes.length > 0 : false,
        replies: comment.replies.map((reply) => ({
          ...reply,
          isOwner: Boolean(userId && reply.userId === userId),
          isLiked: 'likes' in reply ? reply.likes.length > 0 : false,
        })),
      })),
    })
  } catch (error) {
    console.error('GET POST COMMENTS ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil komentar' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const allowed = await canAccessPost(params.id, session.user.id)

    if (!allowed) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak tersedia' },
        { status: 404 }
      )
    }

    const body = await req.json()
    const data = commentSchema.parse(body)

    if (data.parentId) {
      const parent = await prisma.postComment.findUnique({
        where: { id: data.parentId },
        select: {
          id: true,
          postId: true,
          parentId: true,
        },
      })

      if (!parent || parent.postId !== params.id || parent.parentId) {
        return NextResponse.json(
          { success: false, message: 'Komentar induk tidak valid' },
          { status: 400 }
        )
      }
    }

    const comment = await prisma.postComment.create({
      data: {
        postId: params.id,
        userId: session.user.id,
        content: data.content,
        parentId: data.parentId || null,
      },
      include: {
        user: { select: userSelect },
        _count: {
          select: { likes: true, replies: true },
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: data.parentId
          ? 'Balasan berhasil dikirim'
          : 'Komentar berhasil dikirim',
        comment,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Isi komentar tidak valid' },
        { status: 400 }
      )
    }

    console.error('CREATE POST COMMENT ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal mengirim komentar' },
      { status: 500 }
    )
  }
}
    
