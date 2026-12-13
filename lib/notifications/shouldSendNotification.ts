
import { prisma } from '@/lib/db/prisma'

const CATEGORY_BY_TYPE: Record<string, string> = {
  FOLLOW: 'communityActivity',
  NEW_SERIES: 'comicUpdates',
  NEW_CHAPTER: 'comicUpdates',
  ANNOUNCEMENT: 'announcements',
  SYSTEM: 'announcements',
}

export async function shouldSendNotification(
  userId: string,
  type: string
): Promise<boolean> {
  try {
    const category = CATEGORY_BY_TYPE[type]

    // Tipe yang belum dipetakan tidak dikirim otomatis.
    if (!category) return false

    const setting = await prisma.siteSetting.findUnique({
      where: {
        key: `notification_preferences:${userId}`,
      },
      select: {
        value: true,
      },
    })

    // Belum pernah mengaktifkan notifikasi.
    if (!setting || !setting.value || typeof setting.value !== 'object') {
      return false
    }

    const preferences = setting.value as {
      enabled?: unknown
      categories?: Record<string, unknown>
    }

    if (preferences.enabled !== true) return false

    return preferences.categories?.[category] === true
  } catch (error) {
    console.error('NOTIFICATION PREFERENCE CHECK ERROR:', error)
    return false
  }
}
