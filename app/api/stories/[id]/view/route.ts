
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: { id: string }
}

export async function POST(
  req: Request,
  { params }: Context
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Silakan login terlebih dahulu',
        },
        { status: 401 }
      )
    }

    const viewerId = session.user.id

    const story = await prisma.story.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        userId: true,
        visibility: true,
        isArchived: true,
        expiresAt: true,
        user: {
          select: {
            isBanned: true,
          },
        },
      },
    })

    if (!story) {
      return NextResponse.json(
        {
          success: false,
          message: 'Story tidak ditemukan',
        },
        { status: 404 }
      )
    }

    if (
      story.isArchived ||
      story.expiresAt <= new Date() ||
      story.user.isBanned
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Story sudah tidak tersedia',
        },
        { status: 404 }
      )
    }

    const isOwner = story.userId === viewerId

    if (!isOwner) {
      const [block, follow] = await Promise.all([
        prisma.userBlock.findFirst({
          where: {
            OR: [
              {
                blockerId: viewerId,
                blockedId: story.userId,
              },
              {
                blockerId: story.userId,
                blockedId: viewerId,
              },
            ],
          },
          select: { id: true },
        }),
        story.visibility === 'FOLLOWERS'
          ? prisma.follow.findUnique({
              where: {
                followerId_followingId: {
                  followerId: viewerId,
                  followingId: story.userId,
                },
              },
              select: { id: true },
            })
          : Promise.resolve(null),
      ])

      if (block) {
        return NextResponse.json(
          {
            success: false,
            message: 'Story tidak tersedia',
          },
          { status: 403 }
        )
      }

      if (
        story.visibility === 'PRIVATE' ||
        (story.visibility === 'FOLLOWERS' && !follow)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: 'Kamu tidak memiliki akses ke Story ini',
          },
          { status: 403 }
        )
      }
    }

    // Pemilik Story tidak dihitung sebagai penonton.
    if (isOwner) {
      return NextResponse.json({
        success: true,
        viewed: false,
        isOwner: true,
      })
    }

    await prisma.storyView.upsert({
      where: {
        storyId_userId: {
          storyId: story.id,
          userId: viewerId,
        },
      },
      create: {
        storyId: story.id,
        userId: viewerId,
      },
      update: {},
    })

    const viewCount = await prisma.storyView.count({
      where: {
        storyId: story.id,
      },
    })

    return NextResponse.json({
      success: true,
      viewed: true,
      viewCount,
    })
  } catch (error) {
    console.error('VIEW STORY ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal mencatat tayangan Story',
      },
      { status: 500 }
    )
  }
}
    
