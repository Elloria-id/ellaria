
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { Prisma } from '@prisma/client'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

const SETTING_PREFIX = 'notification_preferences:'

const DEFAULT_PREFERENCES = {
  enabled: false,
  categories: {
    privateMessages: false,
    groupMessages: false,
    latestPosts: false,
    commentsReplies: false,
    communityActivity: false,
    comicUpdates: false,
    announcements: false,
    rankingsAchievements: false,
    shopTransactions: false,
  },
  doNotDisturb: {
    enabled: false,
    start: '22:00',
    end: '07:00',
  },
  sound: false,
  vibration: false,
  hideContent: true,
}

type Preferences = typeof DEFAULT_PREFERENCES

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  )
}

function isTime(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  )
}

function normalizePreferences(value: unknown): Preferences | null {
  if (!isObject(value)) return null

  const categories = value.categories
  const dnd = value.doNotDisturb

  if (!isObject(categories) || !isObject(dnd)) return null

  const categoryKeys = Object.keys(DEFAULT_PREFERENCES.categories)

  for (const key of categoryKeys) {
    if (typeof categories[key] !== 'boolean') return null
  }

  if (
    typeof value.enabled !== 'boolean' ||
    typeof value.sound !== 'boolean' ||
    typeof value.vibration !== 'boolean' ||
    typeof value.hideContent !== 'boolean' ||
    typeof dnd.enabled !== 'boolean' ||
    !isTime(dnd.start) ||
    !isTime(dnd.end)
  ) {
    return null
  }

  return {
    enabled: value.enabled,
    categories: {
      privateMessages: categories.privateMessages as boolean,
      groupMessages: categories.groupMessages as boolean,
      latestPosts: categories.latestPosts as boolean,
      commentsReplies: categories.commentsReplies as boolean,
      communityActivity: categories.communityActivity as boolean,
      comicUpdates: categories.comicUpdates as boolean,
      announcements: categories.announcements as boolean,
      rankingsAchievements: categories.rankingsAchievements as boolean,
      shopTransactions: categories.shopTransactions as boolean,
    },
    doNotDisturb: {
      enabled: dnd.enabled,
      start: dnd.start,
      end: dnd.end,
    },
    sound: value.sound,
    vibration: value.vibration,
    hideContent: value.hideContent,
  }
}

async function getUserId() {
  const session = await getServerSession(authOptions)
  return session?.user?.id || null
}

export async function GET() {
  try {
    const userId = await getUserId()

    if (!userId) {
      return json(
        { success: false, message: 'Silakan login terlebih dahulu.' },
        401
      )
    }

    const setting = await prisma.siteSetting.findUnique({
      where: { key: `${SETTING_PREFIX}${userId}` },
      select: { value: true },
    })

    const preferences = setting
      ? normalizePreferences(setting.value)
      : null

    return json({
      success: true,
      data: preferences || DEFAULT_PREFERENCES,
    })
  } catch (error) {
    console.error('GET NOTIFICATION PREFERENCES ERROR:', error)

    return json(
      { success: false, message: 'Gagal mengambil pengaturan notifikasi.' },
      500
    )
  }
}

export async function PUT(req: Request) {
  try {
    const userId = await getUserId()

    if (!userId) {
      return json(
        { success: false, message: 'Silakan login terlebih dahulu.' },
        401
      )
    }

    let body: unknown

    try {
      body = await req.json()
    } catch {
      return json(
        { success: false, message: 'Format JSON tidak valid.' },
        400
      )
    }

    const preferences = normalizePreferences(body)

    if (!preferences) {
      return json(
        { success: false, message: 'Format pengaturan notifikasi tidak valid.' },
        400
      )
    }

    const key = `${SETTING_PREFIX}${userId}`

    await prisma.siteSetting.upsert({
      where: { key },
      create: {
        key,
        value: preferences as unknown as Prisma.InputJsonValue,
      },
      update: {
        value: preferences as unknown as Prisma.InputJsonValue,
      },
    })

    return json({
      success: true,
      message: 'Pengaturan notifikasi berhasil disimpan.',
      data: preferences,
    })
  } catch (error) {
    console.error('SAVE NOTIFICATION PREFERENCES ERROR:', error)

    return json(
      { success: false, message: 'Gagal menyimpan pengaturan notifikasi.' },
      500
    )
  }
}
