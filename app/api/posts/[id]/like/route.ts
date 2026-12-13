
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: { id: string }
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

    const post = await prisma.post.findUnique({
      where: { id: params.id },
      select: { id: true, visibility: true, userId: true },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak ditemukan' },
        { status: 404 }
      )
    }

    if (post.visibility === 'PRIVATE' && post.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak tersedia' },
        { status: 403 }
      )
    }

    if (post.visibility === 'FOLLOWERS' && post.userId !== session.user.id) {
      const follow = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: session.user.id,
            followingId: post.userId,
          },
        },
      })

      if (!follow) {
        return NextResponse.json(
          { success: false, message: 'Postingan hanya untuk pengikut' },
          { status: 403 }
        )
      }
    }

    await prisma.postLike.upsert({
      where: {
        postId_userId: {
          postId: post.id,
          userId: session.user.id,
        },
      },
      create: {
        postId: post.id,
        userId: session.user.id,
      },
      update: {},
    })

    return NextResponse.json({ success: true, liked: true })
  } catch (error) {
    console.error('LIKE POST ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal menyukai postingan' },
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

    await prisma.postLike.deleteMany({
      where: {
        postId: params.id,
        userId: session.user.id,
      },
    })

    return NextResponse.json({ success: true, liked: false })
  } catch (error) {
    console.error('UNLIKE POST ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal membatalkan suka' },
      { status: 500 }
    )
  }
}
