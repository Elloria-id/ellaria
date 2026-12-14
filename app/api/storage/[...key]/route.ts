
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'
import { getStorageProvider } from '@/lib/storage/provider'
import { Role } from '@prisma/client'

type RouteContext = {
  params: { key: string[] } | Promise<{ key: string[] }>
}

const PUBLIC_FOLDERS = new Set([
  'covers',
  'chapters',
  'avatars',
  'posts',
])

function validKey(parts: string[]): string | null {
  if (
    !Array.isArray(parts) ||
    parts.length < 2 ||
    parts.some(
      (part) =>
        !part ||
        part === '.' ||
        part === '..' ||
        part.includes('/') ||
        part.includes('\\') ||
        part.includes('\0')
    )
  ) {
    return null
  }

  return parts.join('/')
}

function getMimeType(key: string): string {
  const extension = key.split('.').pop()?.toLowerCase()

  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg'
    case 'png':
      return 'image/png'
    case 'webp':
      return 'image/webp'
    default:
      return 'application/octet-stream'
  }
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const params = await context.params
    const key = validKey(params.key)

    if (!key) {
      return NextResponse.json(
        { success: false, message: 'Storage key tidak valid' },
        { status: 400 }
      )
    }

    const folder = key.split('/')[0]
    const isPrivate = folder === 'proofs'

    if (!isPrivate && !PUBLIC_FOLDERS.has(folder)) {
      return NextResponse.json(
        { success: false, message: 'File tidak ditemukan' },
        { status: 404 }
      )
    }

    if (isPrivate) {
      const session = await getServerSession(authOptions)

      if (!session?.user?.id) {
        return NextResponse.json(
          { success: false, message: 'Unauthorized' },
          { status: 401 }
        )
      }

      const viewer = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          role: true,
          isBanned: true,
          userRoles: {
            select: { role: true },
          },
        },
      })

      if (!viewer || viewer.isBanned) {
        return NextResponse.json(
          { success: false, message: 'Tidak memiliki akses' },
          { status: 403 }
        )
      }

      const roles = new Set<Role>([
        viewer.role,
        ...viewer.userRoles.map((item) => item.role),
      ])

      const isPrivileged =
        roles.has(Role.ADMIN) ||
        roles.has(Role.FOUNDER)

      // Pemilik hanya dapat melihat bukti miliknya sendiri.
      const isOwner = key.startsWith(
        `proofs/${session.user.id}-`
      )

      if (!isOwner && !isPrivileged) {
        return NextResponse.json(
          { success: false, message: 'Tidak memiliki akses' },
          { status: 403 }
        )
      }
    }

    const storage = getStorageProvider()

    if (
      isPrivate &&
      'readPrivateFile' in storage &&
      typeof storage.readPrivateFile === 'function'
    ) {
      const file = await storage.readPrivateFile(key)

      return new NextResponse(new Uint8Array(file), {
        status: 200,
        headers: {
          'Content-Type': getMimeType(key),
          'Content-Length': String(file.length),
          'Cache-Control': 'private, no-store, max-age=0',
          'X-Content-Type-Options': 'nosniff',
          'Content-Disposition': 'inline',
        },
      })
    }

    const signedUrl = await storage.getSignedUrl(key, 300)

    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: {
        'Cache-Control': isPrivate
          ? 'private, no-store, max-age=0'
          : 'public, max-age=60',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('Storage image access error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gambar tidak dapat diakses',
      },
      { status: 404 }
    )
  }
}
    
