
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

type Context = {
  params: {
    id: string
  }
}

const noStore = {
  'Cache-Control': 'no-store, max-age=0',
}

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: noStore,
  })
}

export async function GET(_req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return jsonResponse(
        { success: false, message: 'Silakan login terlebih dahulu' },
        401
      )
    }

    const userId = session.user.id
    const conversationId = params.id

    const participant = await prisma.conversationParticipant.findFirst({
      where: {
        conversationId,
        userId,
      },
      select: { id: true },
    })

    if (!participant) {
      return jsonResponse(
        { success: false, message: 'Akses percakapan ditolak' },
        403
      )
    }

    const others = await prisma.conversationParticipant.findMany({
      where: {
        conversationId,
        userId: { not: userId },
      },
      select: { userId: true },
      take: 2,
    })

    if (others.length !== 1) {
      return jsonResponse(
        { success: false, message: 'Percakapan tidak valid' },
        403
      )
    }

    const blocked = await prisma.userBlock.findFirst({
      where: {
        OR: [
          { blockerId: userId, blockedId: others[0].userId },
          { blockerId: others[0].userId, blockedId: userId },
        ],
      },
      select: { id: true },
    })

    if (blocked) {
      return jsonResponse(
        { success: false, message: 'Akses percakapan ditolak' },
        403
      )
    }

    const [streak, days] = await Promise.all([
      prisma.conversationStreak.findUnique({
        where: { conversationId },
      }),
      prisma.conversationStreakDay.findMany({
        where: { conversationId },
        orderBy: { localDate: 'desc' },
        take: 30,
        select: {
          userId: true,
          localDate: true,
          qualifiedMessageCount: true,
        },
      }),
    ])

    return jsonResponse({
      success: true,
      data: {
        currentStreak: streak?.currentStreak ?? 0,
        longestStreak: streak?.longestStreak ?? 0,
        isActive: streak?.isActive ?? false,
        lastQualifiedDate: streak?.lastQualifiedDate ?? null,
        days,
      },
    })
  } catch (error) {
    console.error('GET_CONVERSATION_STREAK_ERROR:', error)

    return jsonResponse(
      { success: false, message: 'Gagal mengambil data streak' },
      500
    )
  }
}
    
