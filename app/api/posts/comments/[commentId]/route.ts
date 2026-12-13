
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

type Context = {
  params: { commentId: string }
}

const updateSchema = z.object({
  content: z.string().trim().min(1).max(2000),
})

export async function PATCH(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const data = updateSchema.parse(body)

    const comment = await prisma.postComment.findUnique({
      where: { id: params.commentId },
      select: {
        id: true,
        userId: true,
        post: {
          select: {
            userId: true,
          },
        },
      },
    })

    if (!comment) {
      return NextResponse.json(
        { success: false, message: 'Komentar tidak ditemukan' },
        { status: 404 }
      )
    }

    if (comment.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, message: 'Kamu hanya bisa mengedit komentarmu sendiri' },
        { status: 403 }
      )
    }

    if (comment.post.userId !== session.user.id) {
      const block = await prisma.userBlock.findFirst({
        where: {
          OR: [
            {
              blockerId: session.user.id,
              blockedId: comment.post.userId,
            },
            {
              blockerId: comment.post.userId,
              blockedId: session.user.id,
            },
          ],
        },
        select: { id: true },
      })

      if (block) {
        return NextResponse.json(
          { success: false, message: 'Postingan tidak tersedia' },
          { status: 403 }
        )
      }
    }

    const updated = await prisma.postComment.update({
      where: { id: comment.id },
      data: { content: data.content },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Komentar berhasil diperbarui',
      comment: updated,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: 'Isi komentar tidak valid' },
        { status: 400 }
      )
    }

    console.error('UPDATE POST COMMENT ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal mengedit komentar' },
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

    const comment = await prisma.postComment.findUnique({
      where: { id: params.commentId },
      select: {
        id: true,
        userId: true,
        post: {
          select: {
            userId: true,
          },
        },
      },
    })

    if (!comment) {
      return NextResponse.json(
        { success: false, message: 'Komentar tidak ditemukan' },
        { status: 404 }
      )
    }

    if (comment.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, message: 'Kamu hanya bisa menghapus komentarmu sendiri' },
        { status: 403 }
      )
    }

    if (comment.post.userId !== session.user.id) {
      const block = await prisma.userBlock.findFirst({
        where: {
          OR: [
            {
              blockerId: session.user.id,
              blockedId: comment.post.userId,
            },
            {
              blockerId: comment.post.userId,
              blockedId: session.user.id,
            },
          ],
        },
        select: { id: true },
      })

      if (block) {
        return NextResponse.json(
          { success: false, message: 'Postingan tidak tersedia' },
          { status: 403 }
        )
      }
    }

    await prisma.postComment.delete({
      where: { id: comment.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Komentar berhasil dihapus',
    })
  } catch (error) {
    console.error('DELETE POST COMMENT ERROR:', error)
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus komentar' },
      { status: 500 }
    )
  }
}
