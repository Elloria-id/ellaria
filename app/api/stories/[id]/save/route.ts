
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: { id: string }
}

async function checkStoryAccess(storyId: string, userId: string) {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: {
      id: true,
      userId: true,
      visibility: true,
      allowSave: true,
      isArchived: true,
      expiresAt: true,
      user: {
        select: { isBanned: true },
      },
    },
  })

  if (!story || story.isArchived || story.expiresAt <= new Date() || story.user.isBanned) {
    return { allowed: false, story: null, status: 404 }
  }

  if (story.userId === userId) {
    return { allowed: true, story, status: 200 }
  }

  const block = await prisma.userBlock.findFirst({
    where: {
      OR: [
        { blockerId: userId, blockedId: story.userId },
        { blockerId: story.userId, blockedId: userId },
      ],
    },
    select: { id: true },
  })

  if (block) {
    return { allowed: false, story, status: 403 }
  }

  if (story.visibility === 'PRIVATE') {
    return { allowed: false, story, status: 403 }
  }

  if (story.visibility === 'FOLLOWERS') {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: userId,
          followingId: story.userId,
        },
      },
      select: { id: true },
    })

    if (!follow) {
      return { allowed: false, story, status: 403 }
    }
  }

  return { allowed: true, story, status: 200 }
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

    const userId = session.user.id
    const access = await checkStoryAccess(params.id, userId)

    if (!access.allowed || !access.story) {
      return NextResponse.json(
        { success: false, message: 'Story tidak tersedia' },
        { status: access.status }
      )
    }

    if (access.story.userId === userId) {
      return NextResponse.json(
        { success: false, message: 'Tidak perlu menyimpan Story milik sendiri' },
        { status: 400 }
      )
    }

    if (!access.story.allowSave) {
      return NextResponse.json(
        { success: false, message: 'Pemilik Story tidak mengizinkan penyimpanan' },
        { status: 403 }
      )
    }

    await prisma.storySave.upsert({
      where: {
        storyId_userId: {
          storyId: params.id,
          userId,
        },
      },
      create: {
        storyId: params.id,
        userId,
      },
      update: {},
    })

    return NextResponse.json({
      success: true,
      saved: true,
      message: 'Story berhasil disimpan',
    })
  } catch (error) {
    console.error('SAVE STORY ERROR:', error)

    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan Story' },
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

    const userId = session.user.id
    const access = await checkStoryAccess(params.id, userId)

    if (!access.allowed || !access.story) {
      return NextResponse.json(
        { success: false, message: 'Story tidak tersedia' },
        { status: access.status }
      )
    }

    await prisma.storySave.deleteMany({
      where: {
        storyId: params.id,
        userId,
      },
    })

    return NextResponse.json({
      success: true,
      saved: false,
      message: 'Story dihapus dari simpanan',
    })
  } catch (error) {
    console.error('UNSAVE STORY ERROR:', error)

    return NextResponse.json(
      { success: false, message: 'Gagal menghapus simpanan Story' },
      { status: 500 }
    )
  }
}
    
