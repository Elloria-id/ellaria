
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { getDirectMessageSignedUrl } from '@/lib/storage/DirectMessagesUpload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Context = {
  params: {
    id: string
    mediaId: string
  }
}

const noStore = {
  'Cache-Control': 'no-store, max-age=0',
}

function respond(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: noStore,
  })
}

export async function GET(
  _req: Request,
  { params }: Context
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return respond(
        { success: false, message: 'Silakan login terlebih dahulu' },
        401
      )
    }

    const userId = session.user.id
    const conversationId = params.id
    const mediaId = params.mediaId

    if (!conversationId || !mediaId) {
      return respond(
        { success: false, message: 'Media tidak valid' },
        400
      )
    }

    const participant =
      await prisma.conversationParticipant.findFirst({
        where: {
          conversationId,
          userId,
        },
        select: { id: true },
      })

    if (!participant) {
      return respond(
        { success: false, message: 'Akses percakapan ditolak' },
        403
      )
    }

    const others =
      await prisma.conversationParticipant.findMany({
        where: {
          conversationId,
          userId: { not: userId },
        },
        select: { userId: true },
        take: 2,
      })

    if (others.length !== 1) {
      return respond(
        { success: false, message: 'Percakapan tidak valid' },
        403
      )
    }

    const blocked = await prisma.userBlock.findFirst({
      where: {
        OR: [
          {
            blockerId: userId,
            blockedId: others[0].userId,
          },
          {
            blockerId: others[0].userId,
            blockedId: userId,
          },
        ],
      },
      select: { id: true },
    })

    if (blocked) {
      return respond(
        { success: false, message: 'Akses media tidak diizinkan' },
        403
      )
    }

    const media = await prisma.directMessageMedia.findFirst({
      where: {
        id: mediaId,
        message: {
          conversationId,
          isDeleted: false,
        },
      },
      select: {
        id: true,
        type: true,
        url: true,
        thumbnailUrl: true,
        width: true,
        height: true,
        duration: true,
      },
    })

    if (!media || !media.url.startsWith(`dm/${conversationId}/`)) {
      return respond(
        { success: false, message: 'Media tidak ditemukan' },
        404
      )
    }

    const signedUrl = await getDirectMessageSignedUrl(
      media.url,
      300
    )

    return respond({
      success: true,
      data: {
        id: media.id,
        type: media.type,
        url: signedUrl,
        thumbnailUrl: media.thumbnailUrl,
        width: media.width,
        height: media.height,
        duration: media.duration,
        expiresIn: 300,
      },
    })
  } catch (error) {
    console.error('GET_DM_MEDIA_URL_ERROR:', error)

    return respond(
      { success: false, message: 'Gagal membuka media' },
      500
    )
  }
}
    
