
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

async function getConversationAccess(
  conversationId: string,
  userId: string
) {
  const participants = await prisma.conversationParticipant.findMany({
    where: { conversationId },
    select: {
      id: true,
      userId: true,
      lastReadAt: true,
    },
    take: 3,
  })

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: { isGroup: true },
  })
  if (!conversation) return null

  const ownParticipant = participants.find(
    (participant) => participant.userId === userId
  )

  const otherParticipant = participants.find(
    (participant) => participant.userId !== userId
  )

  if (!ownParticipant || (!conversation.isGroup && !otherParticipant)) return null
  if (conversation.isGroup) return { ownParticipant, otherParticipant: null }

  const blocked = await prisma.userBlock.findFirst({
    where: {
      OR: [
        {
          blockerId: userId,
          blockedId: otherParticipant.userId,
        },
        {
          blockerId: otherParticipant.userId,
          blockedId: userId,
        },
      ],
    },
    select: { id: true },
  })

  if (blocked) return null

  return {
    ownParticipant,
    otherParticipant,
  }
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

    if (session.user.isBanned) {
      return jsonResponse(
        { success: false, message: 'Akun Anda dibatasi dan tidak dapat menggunakan pesan pribadi' },
        403
      )
    }

    const conversationId = params.id

    if (!conversationId) {
      return jsonResponse(
        { success: false, message: 'Percakapan tidak valid' },
        400
      )
    }

    const access = await getConversationAccess(
      conversationId,
      session.user.id
    )

    if (!access) {
      return jsonResponse(
        { success: false, message: 'Akses percakapan ditolak' },
        403
      )
    }

    return jsonResponse({
      success: true,
      data: {
        conversationId,
        otherReadAt:
          access.otherParticipant?.lastReadAt?.toISOString() ?? null,
      },
    })
  } catch (error) {
    console.error('GET_MESSAGE_READ_STATUS_ERROR:', error)

    return jsonResponse(
      { success: false, message: 'Gagal mengambil status pesan' },
      500
    )
  }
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

    if (session.user.isBanned) {
      return jsonResponse(
        { success: false, message: 'Akun Anda dibatasi dan tidak dapat menggunakan pesan pribadi' },
        403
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

    const access = await getConversationAccess(
      conversationId,
      userId
    )

    if (!access) {
      return jsonResponse(
        { success: false, message: 'Akses percakapan ditolak' },
        403
      )
    }

    const readAt = new Date()

    await prisma.conversationParticipant.update({
      where: {
        id: access.ownParticipant.id,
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
    
