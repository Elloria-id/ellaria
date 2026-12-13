
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: { id: string }
}

const updateSchema = z.object({
  content: z.string().max(5000).nullable().optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
  visibility: z.enum(['PUBLIC', 'FOLLOWERS', 'PRIVATE']).optional(),
}).refine(
  (data) =>
    data.content !== undefined ||
    data.mediaUrls !== undefined ||
    data.visibility !== undefined
)

export async function PATCH(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const data = updateSchema.parse(await req.json())
    const post = await prisma.post.findUnique({
      where: { id: params.id },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak ditemukan' },
        { status: 404 }
      )
    }

    if (post.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, message: 'Kamu hanya bisa mengedit postingan sendiri' },
        { status: 403 }
      )
    }

    const content =
      data.content !== undefined
        ? data.content?.trim() || null
        : post.content

    const mediaUrls = data.mediaUrls ?? post.mediaUrls

    if (!content && mediaUrls.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak boleh kosong' },
        { status: 400 }
      )
    }

    const type =
      content && mediaUrls.length
        ? 'MIXED'
        : mediaUrls.length
          ? 'IMAGE'
          : 'TEXT'

    const updated = await prisma.post.update({
      where: { id: params.id },
      data: {
        content,
        mediaUrls,
        type,
        ...(data.visibility !== undefined
          ? { visibility: data.visibility }
          : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
            role: true,
            level: true,
          },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Postingan berhasil diperbarui',
      post: updated,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Data postingan tidak valid' },
        { status: 400 }
      )
    }

    console.error('UPDATE POST ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal mengedit postingan' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const post = await prisma.post.findUnique({
      where: { id: params.id },
      select: { id: true, userId: true },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Postingan tidak ditemukan' },
        { status: 404 }
      )
    }

    if (post.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, message: 'Kamu hanya bisa menghapus postingan sendiri' },
        { status: 403 }
      )
    }

    await prisma.post.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Postingan berhasil dihapus',
    })
  } catch (error) {
    console.error('DELETE POST ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus postingan' },
      { status: 500 }
    )
  }
}
