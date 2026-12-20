import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/auth'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

type Context = { params: { id: string } }

const headers = { 'Cache-Control': 'private, no-store, max-age=0' }

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers })
}

async function getGroup(id: string, userId: string) {
  return prisma.conversation.findFirst({
    where: {
      id,
      isGroup: true,
      participants: { some: { userId } },
    },
    include: {
      participants: {
        orderBy: { joinedAt: 'asc' },
        include: {
          user: {
            select: { id: true, username: true, displayName: true, avatar: true },
          },
        },
      },
    },
  })
}

type GroupRecord = NonNullable<Awaited<ReturnType<typeof getGroup>>>

function membersOf(group: GroupRecord) {
  return group.participants.map((participant) => participant.user)
}

function creatorIdOf(group: GroupRecord) {
  return group.createdById || group.participants[0]?.userId || null
}

export async function GET(_req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id
    if (!session?.user?.id) return json({ success: false, message: 'Silakan login terlebih dahulu.' }, 401)
    if (session.user.isBanned) return json({ success: false, message: 'Akun Anda dibatasi.' }, 403)

    const group = await getGroup(params.id, userId)
    if (!group) return json({ success: false, message: 'Grup tidak ditemukan atau akses ditolak.' }, 404)

    return json({
      success: true,
      data: {
        id: group.id,
        groupName: group.groupName,
        createdById: group.createdById,
        members: membersOf(group),
        memberCount: group.participants.length,
      },
    })
  } catch (error) {
    console.error('GET_GROUP_DETAILS_ERROR:', error)
    return json({ success: false, message: 'Gagal memuat info grup.' }, 500)
  }
}

export async function PATCH(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id
    if (!session?.user?.id) return json({ success: false, message: 'Silakan login terlebih dahulu.' }, 401)
    if (session.user.isBanned) return json({ success: false, message: 'Akun Anda dibatasi.' }, 403)

    const group = await getGroup(params.id, userId)
    if (!group) return json({ success: false, message: 'Grup tidak ditemukan atau akses ditolak.' }, 404)
    if (creatorIdOf(group) !== userId) return json({ success: false, message: 'Hanya pembuat grup yang dapat mengubah nama.' }, 403)

    const body: unknown = await req.json().catch(() => null)
    const name = body && typeof body === 'object' && !Array.isArray(body) && typeof (body as Record<string, unknown>).name === 'string'
      ? ((body as Record<string, unknown>).name as string).trim()
      : ''
    if (!name || name.length > 60) return json({ success: false, message: 'Nama grup wajib diisi dan maksimal 60 karakter.' }, 400)

    const updated = await prisma.conversation.update({
      where: { id: group.id },
      data: { groupName: name },
      select: { id: true, groupName: true },
    })
    return json({ success: true, message: 'Nama grup berhasil diperbarui.', data: updated })
  } catch (error) {
    console.error('RENAME_GROUP_ERROR:', error)
    return json({ success: false, message: 'Nama grup gagal diperbarui.' }, 500)
  }
}

export async function POST(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id
    if (!session?.user?.id) return json({ success: false, message: 'Silakan login terlebih dahulu.' }, 401)
    if (session.user.isBanned) return json({ success: false, message: 'Akun Anda dibatasi.' }, 403)

    const group = await getGroup(params.id, userId)
    if (!group) return json({ success: false, message: 'Grup tidak ditemukan atau akses ditolak.' }, 404)
    if (creatorIdOf(group) !== userId) return json({ success: false, message: 'Hanya pembuat grup yang dapat menambahkan anggota.' }, 403)

    const body: unknown = await req.json().catch(() => null)
    const payload = body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : {}
    const raw = Array.isArray(payload.usernames) ? payload.usernames : []
    const usernames = Array.from(new Set(raw.filter((value): value is string => typeof value === 'string')
      .map((value) => value.trim().replace(/^@/, '').toLowerCase()).filter(Boolean)))
    if (!usernames.length || usernames.length > 20) return json({ success: false, message: 'Masukkan 1 sampai 20 username.' }, 400)

    const currentIds = new Set(group.participants.map((participant) => participant.userId))
    const users = await prisma.user.findMany({
      where: {
        isBanned: false,
        OR: usernames.map((username) => ({ username: { equals: username, mode: 'insensitive' as const } })),
      },
      select: { id: true, username: true, displayName: true, avatar: true },
    })
    const found = new Set(users.map((user) => user.username.toLowerCase()))
    const missing = usernames.filter((username) => !found.has(username))
    if (missing.length) return json({ success: false, message: `Username tidak ditemukan: ${missing.join(', ')}` }, 404)

    const additions = users.filter((user) => !currentIds.has(user.id))
    if (!additions.length) return json({ success: false, message: 'Semua akun tersebut sudah menjadi anggota grup.' }, 409)
    if (group.participants.length + additions.length > 20) return json({ success: false, message: 'Grup maksimal 20 anggota.' }, 400)

    await prisma.conversationParticipant.createMany({
      data: additions.map((user) => ({ conversationId: group.id, userId: user.id })),
      skipDuplicates: true,
    })
    const refreshed = await getGroup(group.id, userId)
    if (!refreshed) return json({ success: false, message: 'Grup tidak ditemukan.' }, 404)
    return json({ success: true, message: 'Anggota berhasil ditambahkan.', data: { members: membersOf(refreshed) } }, 201)
  } catch (error) {
    console.error('ADD_GROUP_MEMBERS_ERROR:', error)
    return json({ success: false, message: 'Anggota gagal ditambahkan.' }, 500)
  }
}

export async function DELETE(req: Request, { params }: Context) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id
    if (!session?.user?.id) return json({ success: false, message: 'Silakan login terlebih dahulu.' }, 401)
    if (session.user.isBanned) return json({ success: false, message: 'Akun Anda dibatasi.' }, 403)

    const group = await getGroup(params.id, userId)
    if (!group) return json({ success: false, message: 'Grup tidak ditemukan atau akses ditolak.' }, 404)

    const body: unknown = await req.json().catch(() => ({}))
    const payload = body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : {}
    const isLeaving = payload.leave === true
    const targetUsername = typeof payload.username === 'string' ? payload.username.trim().replace(/^@/, '') : ''

    if (isLeaving) {
      if (creatorIdOf(group) === userId) return json({ success: false, message: 'Pembuat grup harus menunjuk admin baru sebelum keluar.' }, 403)
      await prisma.conversationParticipant.deleteMany({ where: { conversationId: group.id, userId } })
      return json({ success: true, message: 'Kamu telah keluar dari grup.' })
    }

    if (creatorIdOf(group) !== userId) return json({ success: false, message: 'Hanya pembuat grup yang dapat mengeluarkan anggota.' }, 403)
    if (!targetUsername) return json({ success: false, message: 'Username anggota wajib diisi.' }, 400)

    const target = group.participants.find((participant) => participant.user.username.toLowerCase() === targetUsername.toLowerCase())
    if (!target) return json({ success: false, message: 'Anggota tidak ditemukan di grup ini.' }, 404)
    if (target.userId === userId) return json({ success: false, message: 'Pembuat grup tidak dapat mengeluarkan dirinya sendiri.' }, 400)

    await prisma.conversationParticipant.delete({ where: { id: target.id } })
    const refreshed = await getGroup(group.id, userId)
    return json({
      success: true,
      message: 'Anggota berhasil dikeluarkan.',
      data: refreshed ? { members: membersOf(refreshed) } : undefined,
    })
  } catch (error) {
    console.error('REMOVE_GROUP_MEMBER_ERROR:', error)
    return json({ success: false, message: 'Anggota gagal dikeluarkan.' }, 500)
  }
}
