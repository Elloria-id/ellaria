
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

function getLocalDate(timezone: string, date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  )

  return new Date(
    Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day)
    )
  )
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
      where: { conversationId, userId },
      select: {
        id: true,
        user: {
          select: { timezone: true },
        },
      },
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
      select: {
        userId: true,
        user: {
          select: {
            username: true,
            displayName: true,
            timezone: true,
          },
        },
      },
      take: 2,
    })

    if (others.length !== 1) {
      return jsonResponse(
        { success: false, message: 'Percakapan tidak valid' },
        403
      )
    }

    const other = others[0]

    const blocked = await prisma.userBlock.findFirst({
      where: {
        OR: [
          { blockerId: userId, blockedId: other.userId },
          { blockerId: other.userId, blockedId: userId },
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

    const now = new Date()

    const [streak, days, firstMessage] = await Promise.all([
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
      prisma.directMessage.findFirst({
        where: {
          conversationId,
          isDeleted: false,
        },
        orderBy: { createdAt: 'asc' },
        select: { id: true },
      }),
    ])

    const isActive = streak?.isActive ?? false
    const hasStartedChat = Boolean(firstMessage)

    const currentUserDate = getLocalDate(
      participant.user.timezone || 'Asia/Jakarta',
      now
    )

    const otherUserDate = getLocalDate(
      other.user.timezone || 'Asia/Jakarta',
      now
    )

    const currentUserHasToday = days.some(
      (day) =>
        day.userId === userId &&
        day.localDate.getTime() === currentUserDate.getTime()
    )

    const otherUserHasToday = days.some(
      (day) =>
        day.userId === other.userId &&
        day.localDate.getTime() === otherUserDate.getTime()
    )

    let prompt: {
      type: string
      message: string
    } | null = null

    if (!isActive && hasStartedChat) {
      prompt = {
        type: 'BUILD_STREAK',
        message: `Ngobrol terus setiap hari bersama ${
          other.user.displayName || other.user.username
        } untuk membuat Streak!`,
      }
    } else if (isActive && (!currentUserHasToday || !otherUserHasToday)) {
      prompt = {
        type: 'KEEP_STREAK',
        message: 'Terus ngobrol hari ini untuk menjaga Streak kalian.',
      }
    }

    return jsonResponse({
      success: true,
      data: {
        currentStreak: streak?.currentStreak ?? 0,
        longestStreak: streak?.longestStreak ?? 0,
        isActive,
        lastQualifiedDate: streak?.lastQualifiedDate ?? null,
        hasStartedChat,
        prompt,
        today: {
          currentUserHasSent: currentUserHasToday,
          otherUserHasSent: otherUserHasToday,
        },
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
    
