
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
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

    const userId = session.user.id

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        storyArchiveEnabled: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Akun tidak ditemukan',
        },
        { status: 404 }
      )
    }

    if (!user.storyArchiveEnabled) {
      return NextResponse.json({
        success: true,
        enabled: false,
        stories: [],
      })
    }

    const now = new Date()

    await prisma.story.updateMany({
      where: {
        userId,
        isArchived: false,
        expiresAt: {
          lte: now,
        },
      },
      data: {
        isArchived: true,
      },
    })

    const stories = await prisma.story.findMany({
      where: {
        userId,
        isArchived: true,
      },
      take: 60,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            views: true,
            saves: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      enabled: true,
      stories,
    })
  } catch (error) {
    console.error('GET STORY ARCHIVE ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal mengambil arsip Story',
      },
      { status: 500 }
    )
  }
}
    
