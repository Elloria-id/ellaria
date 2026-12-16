
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { publishConversationEvent } from '@/lib/realtime/ably'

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

export async function POST(_req: Request, { params }: Context) {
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

    if (!conversationId) {
      return jsonResponse(
        { success: false, message: 'Percakapan tidak valid' },
        400
      )
    }

    const participant = await prisma.conversationParticipant.findFirst({
      where: {
        conversationId,
        userId,
      },
      select: {
        id: true,
      },
    })

    if (!participant) {
      return jsonResponse(
        { success: false, message: 'Akses percakapan ditolak' },
        403
      )
    }

    const otherParticipants =
      await prisma.conversationParticipant.findMany({
        where: {
          conversationId,
          userId: { not: userId },
        },
        select: {
          userId: true,
        },
        take: 2,
      })

    if (otherParticipants.length !== 1) {
      return jsonResponse(
        { success: false, message: 'Percakapan tidak valid' },
        403
      )
    }

    const otherUserId = otherParticipants[0].userId

    const blocked = await prisma.userBlock.findFirst({
      where: {
        OR: [
          {
            blockerId: userId,
            blockedId: otherUserId,
          },
          {
            blockerId: otherUserId,
            blockedId: userId,
          },
        ],
      },
      select: {
        id: true,
      },
    })

    if (blocked) {
      return jsonResponse(
        { success: false, message: 'Akses percakapan ditolak' },
        403
      )
    }

    const readAt = new Date()

    await prisma.conversationParticipant.update({
      where: {
        id: participant.id,
      },
      data: {
        lastReadAt: readAt,
      },
    })

    let realtimePublished = true

    try {
      await publishConversationEvent(
        conversationId,
        'message:read',
        {
          userId,
          readAt: readAt.toISOString(),
        }
      )
    } catch (error) {
      realtimePublished = false
      console.error('PUBLISH_MESSAGE_READ_ERROR:', error)
    }

    return jsonResponse({
      success: true,
      data: {
        conversationId,
        userId,
        readAt: readAt.toISOString(),
      },
      realtimePublished,
    })
  } catch (error) {
    console.error('MARK_MESSAGES_READ_ERROR:', error)

    return jsonResponse(
      { success: false, message: 'Gagal memperbarui status pesan' },
      500
    )
  }
}
    
