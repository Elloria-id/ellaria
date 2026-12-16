
import 'server-only'

import { prisma } from '@/lib/db/prisma'

type UpdateStreakInput = {
  conversationId: string
  senderId: string
  messageId: string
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

function getUtcDate(date: Date) {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate()
    )
  )
}

function differenceInDays(first: Date, second: Date) {
  return Math.round(
    (getUtcDate(first).getTime() - getUtcDate(second).getTime()) /
      86400000
  )
}

function isQualifyingContent(content: string) {
  const normalized = content.trim().replace(/\s+/g, ' ')

  if (normalized.length < 2 || normalized.length > 5000) {
    return false
  }

  if (/^(.)\1{9,}$/u.test(normalized)) {
    return false
  }

  return true
}

export async function updateConversationStreak({
  conversationId,
  senderId,
  messageId,
}: UpdateStreakInput) {
  const message = await prisma.directMessage.findFirst({
    where: {
      id: messageId,
      conversationId,
      senderId,
      isDeleted: false,
      messageType: 'TEXT',
    },
    select: {
      id: true,
      content: true,
      createdAt: true,
    },
  })

  if (!message || !isQualifyingContent(message.content)) {
    return { qualified: false, reason: 'message_not_qualified' }
  }

  const participants =
    await prisma.conversationParticipant.findMany({
      where: { conversationId },
      select: {
        userId: true,
        user: {
          select: { timezone: true },
        },
      },
      take: 3,
    })

  if (
    participants.length !== 2 ||
    !participants.some((participant) => participant.userId === senderId)
  ) {
    return { qualified: false, reason: 'invalid_conversation' }
  }

  const sender = participants.find(
    (participant) => participant.userId === senderId
  )

  const other = participants.find(
    (participant) => participant.userId !== senderId
  )

  if (!sender || !other) {
    return { qualified: false, reason: 'invalid_participants' }
  }

  const normalizedContent = message.content
    .trim()
    .replace(/\s+/g, ' ')

  const duplicate = await prisma.directMessage.findFirst({
    where: {
      id: { not: message.id },
      conversationId,
      senderId,
      content: normalizedContent,
      isDeleted: false,
      createdAt: {
        gte: new Date(message.createdAt.getTime() - 60 * 1000),
        lt: message.createdAt,
      },
    },
    select: { id: true },
  })

  if (duplicate) {
    return { qualified: false, reason: 'repeated_message' }
  }

  const now = message.createdAt
  const senderDate = getLocalDate(
    sender.user.timezone || 'Asia/Jakarta',
    now
  )
  const otherDate = getLocalDate(
    other.user.timezone || 'Asia/Jakarta',
    now
  )

  try {
    return await prisma.$transaction(
      async (tx) => {
        await tx.conversationStreakDay.upsert({
          where: {
            conversationId_userId_localDate: {
              conversationId,
              userId: senderId,
              localDate: senderDate,
            },
          },
          create: {
            conversationId,
            userId: senderId,
            localDate: senderDate,
            qualifiedMessageCount: 1,
          },
          update: {
            qualifiedMessageCount: { increment: 1 },
          },
        })

        const otherDay = await tx.conversationStreakDay.findUnique({
          where: {
            conversationId_userId_localDate: {
              conversationId,
              userId: other.userId,
              localDate: otherDate,
            },
          },
          select: { id: true },
        })

        if (!otherDay) {
          return { qualified: true, streakUpdated: false }
        }

        const streakDate = getUtcDate(now)

        const current = await tx.conversationStreak.findUnique({
          where: { conversationId },
        })

        if (
          current?.lastQualifiedDate &&
          differenceInDays(streakDate, current.lastQualifiedDate) === 0
        ) {
          return {
            qualified: true,
            streakUpdated: false,
            currentStreak: current.currentStreak,
            longestStreak: current.longestStreak,
          }
        }

        const continues =
          current?.lastQualifiedDate &&
          differenceInDays(streakDate, current.lastQualifiedDate) === 1

        const nextStreak = continues
          ? (current?.currentStreak ?? 0) + 1
          : 1

        const updated = await tx.conversationStreak.upsert({
          where: { conversationId },
          create: {
            conversationId,
            currentStreak: 1,
            longestStreak: 1,
            lastQualifiedDate: streakDate,
            isActive: true,
          },
          update: {
            currentStreak: nextStreak,
            longestStreak: Math.max(
              current?.longestStreak ?? 0,
              nextStreak
            ),
            lastQualifiedDate: streakDate,
            isActive: true,
          },
        })

        return {
          qualified: true,
          streakUpdated: true,
          currentStreak: updated.currentStreak,
          longestStreak: updated.longestStreak,
        }
      },
      {
        isolationLevel: 'Serializable',
      }
    )
  } catch (error) {
    console.error('UPDATE_CONVERSATION_STREAK_ERROR:', error)
    throw error
  }
}
    
