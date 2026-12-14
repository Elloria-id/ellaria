
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

type Context = {
  params: {
    id: string
  }
}

export async function DELETE(
  _req: Request,
  { params }: Context
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Silakan login terlebih dahulu',
        },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const storyId = params.id

    if (!storyId || typeof storyId !== 'string') {
      return NextResponse.json(
        {
          success: false,
          message: 'ID Story tidak valid',
        },
        { status: 400 }
      )
    }

    const result = await prisma.story.deleteMany({
      where: {
        id: storyId,
        userId,
        isArchived: true,
      },
    })

    if (result.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Story tidak ditemukan dalam arsip',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      deleted: true,
      message: 'Story berhasil dihapus secara permanen',
    })
  } catch (error) {
    console.error('DELETE ARCHIVED STORY ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal menghapus Story dari arsip',
      },
      { status: 500 }
    )
  }
}
    
