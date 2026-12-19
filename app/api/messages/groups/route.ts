import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

const headers = { 'Cache-Control': 'private, no-store, max-age=0' }

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers })
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    if (!userId) return json({ success: false, message: 'Silakan login terlebih dahulu.' }, 401)
    if (session?.user?.isBanned) return json({ success: false, message: 'Akun Anda dibatasi.' }, 403)

    const body = await req.json().catch(() => null)
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const rawUsernames = Array.isArray(body?.usernames) ? body.usernames : []

    if (!name || name.length > 60) {
      return json({ success: false, message: 'Nama grup wajib diisi (maksimal 60 karakter).' }, 400)
    }

    const usernames = [...new Set(rawUsernames
      .filter((value: unknown): value is string => typeof value === 'string')
      .map((value: string) => value.trim().replace(/^@/, '').toLowerCase())
      .filter(Boolean))]

    if (usernames.length < 2 || usernames.length > 19) {
      return json({ success: false, message: 'Masukkan 2 sampai 19 username anggota.' }, 400)
    }

    const users = await prisma.user.findMany({
      where: {
        OR: usernames.map((username) => ({ username: { equals: username, mode: 'insensitive' as const } })),
        isBanned: false,
      },
      select: { id: true, username: true, displayName: true, avatar: true },
    })

    const found = new Set(users.map((user) => user.username.toLowerCase()))
    const missing = usernames.filter((username) => !found.has(username))
    if (missing.length) {
      return json({ success: false, message: `Username tidak ditemukan: ${missing.join(', ')}` }, 404)
    }

    if (users.some((user) => user.id === userId)) {
      return json({ success: false, message: 'Username sendiri tidak perlu dimasukkan.' }, 400)
    }

    const conversation = await prisma.conversation.create({
      data: {
        isGroup: true,
        groupName: name,
        requestStatus: 'ACCEPTED',
        participants: {
          create: [
            { userId },
            ...users.map((user) => ({ userId: user.id })),
          ],
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: { id: true, username: true, displayName: true, avatar: true },
            },
          },
        },
      },
    })

    return json({
      success: true,
      data: {
        id: conversation.id,
        groupName: conversation.groupName,
        isGroup: true,
        members: conversation.participants.map((participant) => participant.user),
        memberCount: conversation.participants.length,
      },
    }, 201)
  } catch (error) {
    console.error('CREATE_MESSAGE_GROUP_ERROR:', error)
    return json({ success: false, message: 'Grup gagal dibuat.' }, 500)
  }
}
