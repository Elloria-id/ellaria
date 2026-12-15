
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { Role } from '@prisma/client'
import { z } from 'zod'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { getStorageProvider } from '@/lib/storage/provider'

type RouteParams = {
  params: {
    chapterId: string
  }
}

const imageSchema = z.object({
  pageNumber: z.number().int().min(1),
  storageKey: z.string().min(1).max(500),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
})

async function getAccess(userId: string, chapterId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      isBanned: true,
      userRoles: {
        select: { role: true },
      },
    },
  })

  if (!user || user.isBanned) {
    return { allowed: false, chapter: null }
  }

  const roles = Array.from(
    new Set([
      user.role,
      ...user.userRoles.map((item) => item.role),
    ])
  )

  const canCreate = roles.some((role) =>
    [
      Role.CREATOR,
      Role.ADMIN,
      Role.FOUNDER,
    ].includes(role)
  )

  if (!canCreate) {
    return { allowed: false, chapter: null }
  }

  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    select: {
      id: true,
      series: {
        select: {
          ownerId: true,
        },
      },
    },
  })

  if (!chapter) {
    return { allowed: false, chapter: null }
  }

  const canManageAll = roles.some((role) =>
    [
      Role.ADMIN,
      Role.FOUNDER,
    ].includes(role)
  )

  if (
    !canManageAll &&
    chapter.series.ownerId !== userId
  ) {
    return { allowed: false, chapter: null }
  }

  return { allowed: true, chapter }
}

export async function GET(
  _req: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const access = await getAccess(
      session.user.id,
      params.chapterId
    )

    if (!access.allowed) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak atau chapter tidak ditemukan.' },
        { status: 403 }
      )
    }

    const images = await prisma.chapterImage.findMany({
      where: { chapterId: params.chapterId },
      orderBy: { pageNumber: 'asc' },
      select: {
        id: true,
        pageNumber: true,
        storageKey: true,
        url: true,
        width: true,
        height: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: images,
    })
  } catch (error) {
    console.error('CHAPTER_IMAGES_GET_ERROR:', error)

    return NextResponse.json(
      { success: false, message: 'Gagal mengambil halaman chapter.' },
      { status: 500 }
    )
  }
}

export async function POST(
  req: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const access = await getAccess(
      session.user.id,
      params.chapterId
    )

    if (!access.allowed) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak atau chapter tidak ditemukan.' },
        { status: 403 }
      )
    }

    let body: unknown

    try {
      body = await req.json()
    } catch {
      return NextResponse.json(
        { success: false, message: 'Format permintaan tidak valid.' },
        { status: 400 }
      )
    }

    const validated = imageSchema.safeParse(body)

    if (!validated.success) {
      return NextResponse.json(
        { success: false, message: 'Data halaman tidak valid.' },
        { status: 400 }
      )
    }

    const data = validated.data
    const expectedPrefix = `chapters/${session.user.id}-`

    if (!data.storageKey.startsWith(expectedPrefix)) {
      return NextResponse.json(
        { success: false, message: 'Storage key tidak valid.' },
        { status: 400 }
      )
    }

    const url = await getStorageProvider().getUrl(
      data.storageKey
    )

    const image = await prisma.chapterImage.upsert({
      where: {
        chapterId_pageNumber: {
          chapterId: params.chapterId,
          pageNumber: data.pageNumber,
        },
      },
      create: {
        chapterId: params.chapterId,
        pageNumber: data.pageNumber,
        storageKey: data.storageKey,
        url,
        width: data.width,
        height: data.height,
      },
      update: {
        storageKey: data.storageKey,
        url,
        width: data.width,
        height: data.height,
      },
    })

    return NextResponse.json({
      success: true,
      data: image,
    })
  } catch (error) {
    console.error('CHAPTER_IMAGES_POST_ERROR:', error)

    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan halaman chapter.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const access = await getAccess(
      session.user.id,
      params.chapterId
    )

    if (!access.allowed) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak atau chapter tidak ditemukan.' },
        { status: 403 }
      )
    }

    let body: unknown

    try {
      body = await req.json()
    } catch {
      return NextResponse.json(
        { success: false, message: 'Format permintaan tidak valid.' },
        { status: 400 }
      )
    }

    const schema = z.object({
      imageId: z.string().min(1),
    })

    const validated = schema.safeParse(body)

    if (!validated.success) {
      return NextResponse.json(
        { success: false, message: 'ID halaman tidak valid.' },
        { status: 400 }
      )
    }

    const image = await prisma.chapterImage.findFirst({
      where: {
        id: validated.data.imageId,
        chapterId: params.chapterId,
      },
    })

    if (!image) {
      return NextResponse.json(
        { success: false, message: 'Halaman tidak ditemukan.' },
        { status: 404 }
      )
    }

    await prisma.chapterImage.delete({
      where: { id: image.id },
    })

    try {
      await getStorageProvider().delete(image.storageKey)
    } catch (storageError) {
      console.error('CHAPTER_IMAGE_STORAGE_DELETE_ERROR:', storageError)
    }

    return NextResponse.json({
      success: true,
      message: 'Halaman berhasil dihapus.',
    })
  } catch (error) {
    console.error('CHAPTER_IMAGES_DELETE_ERROR:', error)

    return NextResponse.json(
      { success: false, message: 'Gagal menghapus halaman.' },
      { status: 500 }
    )
  }
}
    
