
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'

import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: {
    assignmentId: string
  }
}

const reviewSchema = z.object({
  status: z.enum(['APPROVED', 'REVISION_REQUESTED']),
})

export async function PATCH(request: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login.' },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        role: true,
        isBanned: true,
        userRoles: {
          select: { role: true },
        },
      },
    })

    if (!user || user.isBanned) {
      return NextResponse.json(
        { success: false, message: 'Akun tidak tersedia.' },
        { status: 403 }
      )
    }

    const roles = [
      user.role,
      ...user.userRoles.map((item) => item.role),
    ]

    const isAdmin = roles.some((role) =>
      ['ADMIN', 'FOUNDER'].includes(role)
    )

    const canManage = isAdmin || roles.includes('CREATOR')

    if (!canManage) {
      return NextResponse.json(
        { success: false, message: 'Akses Creator diperlukan.' },
        { status: 403 }
      )
    }

    const parsed = reviewSchema.safeParse(await request.json())

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Pilihan pemeriksaan tidak valid.' },
        { status: 400 }
      )
    }

    const assignment = await prisma.translationAssignment.findFirst({
      where: {
        id: params.assignmentId,
        ...(isAdmin
          ? {}
          : {
              chapter: {
                series: {
                  ownerId: session.user.id,
                },
              },
            }),
      },
      select: {
        id: true,
        status: true,
      },
    })

    if (!assignment) {
      return NextResponse.json(
        { success: false, message: 'Tugas tidak ditemukan atau bukan milikmu.' },
        { status: 404 }
      )
    }

    if (assignment.status !== 'SUBMITTED') {
      return NextResponse.json(
        {
          success: false,
          message: 'Hanya terjemahan yang sudah dikirim yang bisa diperiksa.',
        },
        { status: 409 }
      )
    }

    const updated = await prisma.translationAssignment.updateMany({
      where: {
        id: assignment.id,
        status: 'SUBMITTED',
      },
      data: {
        status: parsed.data.status,
      },
    })

    if (updated.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Status tugas sudah berubah. Muat ulang halaman.',
        },
        { status: 409 }
      )
    }

    return NextResponse.json({
      success: true,
      message:
        parsed.data.status === 'APPROVED'
          ? 'Terjemahan berhasil disetujui.'
          : 'Revisi berhasil diminta. Translator dapat mengedit kembali.',
      data: {
        id: assignment.id,
        status: parsed.data.status,
      },
    })
  } catch (error) {
    console.error('CREATOR_TRANSLATION_REVIEW_ERROR:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Gagal memproses pemeriksaan terjemahan.',
      },
      { status: 500 }
    )
  }
}
