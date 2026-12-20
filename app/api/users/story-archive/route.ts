
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Silakan login terlebih dahulu.',
        },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        storyArchiveEnabled: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Akun tidak ditemukan.',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      enabled: user.storyArchiveEnabled,
    })
  } catch (error) {
    console.error('GET STORY ARCHIVE SETTINGS ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal mengambil pengaturan arsip Story.',
      },
      { status: 500 }
    )
  }
}
    
