
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: { commentId: string }
}

async function canAccessPost(postId: string, userId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      userId: true,
      visibility: true,
    },
  })

  if (!post) return false

  if (post.userId !== userId) {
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

export async function POST(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const comment = await prisma.postComment.findUnique({
      where: { id: params.commentId },
      select: {
        id: true,
        postId: true,
      },
    })

    if (!comment) {
      return NextResponse.json(
        { success: false, message: 'Komentar tidak ditemukan' },
        { status: 404 }
      )
    }

    const allowed = await canAccessPost(
      comment.postId,
      session.user.id
    )

    if (!allowed) {
      return NextResponse.json(
        { success: false, message: 'Komentar tidak tersedia' },
        { status: 403 }
      )
    }

    await prisma.postCommentLike.upsert({
      where: {
        commentId_userId: {
          commentId: comment.id,
          userId: session.user.id,
        },
      },
      create: {
        commentId: comment.id,
        userId: session.user.id,
      },
      update: {},
    })

    return NextResponse.json({
      success: true,
      liked: true,
    })
  } catch (error) {
    console.error('LIKE POST COMMENT ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal menyukai komentar' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    await prisma.postCommentLike.deleteMany({
      where: {
        commentId: params.commentId,
        userId: session.user.id,
      },
    })

    return NextResponse.json({
      success: true,
      liked: false,
    })
  } catch (error) {
    console.error('UNLIKE POST COMMENT ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal membatalkan suka' },
      { status: 500 }
    )
  }
}
