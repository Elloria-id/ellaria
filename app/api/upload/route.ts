
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { getStorageProvider } from '@/lib/storage/provider'
import { prisma } from '@/lib/db/prisma'
import { Role } from '@prisma/client'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const uploadSchema = z.object({
  file: z.string(),
  fileName: z.string().min(1).max(255),
  mimeType: z.string(),
  folder: z.enum([
    'proofs',
    'covers',
    'chapters',
    'avatars',
    'posts',
  ]).default('proofs'),
})

async function getCurrentUserRoles(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      isBanned: true,
      userRoles: {
        select: {
          role: true,
        },
      },
    },
  })

  if (!user || user.isBanned) return null

  return Array.from(
    new Set([
      user.role,
      ...user.userRoles.map((item) => item.role),
    ])
  )
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized',
        },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        isBanned: true,
      },
    })

    if (!user || user.isBanned) {
      return NextResponse.json(
        {
          success: false,
          message: 'Akun tidak diizinkan mengunggah file.',
        },
        { status: 403 }
      )
    }

    const body = await req.json()
    const validated = uploadSchema.parse(body)

    if (validated.folder === 'chapters') {
      const roles = await getCurrentUserRoles(
        session.user.id
      )

      if (
        !roles ||
        !roles.some(
          (role) =>
            role === Role.ADMIN ||
            role === Role.FOUNDER
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Hanya admin atau founder yang dapat mengupload halaman chapter',
          },
          { status: 403 }
        )
      }
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(validated.mimeType)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Format file tidak didukung. Gunakan JPEG, PNG, atau WebP.',
        },
        { status: 400 }
      )
    }

    const base64Data =
      validated.file.split(',')[1] || validated.file

    const buffer = Buffer.from(base64Data, 'base64')

    if (!buffer.length) {
      return NextResponse.json(
        {
          success: false,
          message: 'File gambar kosong atau tidak valid.',
        },
        { status: 400 }
      )
    }

    const fileSize = buffer.length

    const maxSize =
      validated.folder === 'avatars'
        ? 3 * 1024 * 1024
        : 5 * 1024 * 1024

    if (fileSize > maxSize) {
      return NextResponse.json(
        {
          success: false,
          message:
            validated.folder === 'avatars'
              ? 'Ukuran foto profil maksimal 3MB.'
              : 'Ukuran file maksimal 5MB.',
        },
        { status: 400 }
      )
    }

    const uniqueId =
      `${session.user.id}-${randomUUID()}`

    const fileExt =
      validated.mimeType === 'image/png'
        ? 'png'
        : validated.mimeType === 'image/webp'
          ? 'webp'
          : 'jpg'

    const storageKey =
      `${validated.folder}/${uniqueId}.${fileExt}`

    const url = await getStorageProvider().upload(
      storageKey,
      buffer,
      validated.mimeType
    )

    return NextResponse.json({
      success: true,
      data: {
        url,
        storageKey,
        fileName: validated.fileName,
        mimeType: validated.mimeType,
        size: fileSize,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Input upload tidak valid.',
        },
        { status: 400 }
      )
    }

    console.error('POST /api/upload:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Upload gagal. Silakan coba lagi.',
      },
      { status: 500 }
    )
  }
}
    
