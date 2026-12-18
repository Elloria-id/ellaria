
'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Plus, Eye, Bookmark, X, Loader2, RefreshCw } from 'lucide-react'

type Story = {
  id: string
  mediaUrl: string
  mediaType: 'IMAGE' | 'VIDEO'
  caption: string | null
  visibility: string
  allowSave: boolean
  createdAt: string
  expiresAt: string
  hasViewed: boolean
  isSaved: boolean
  user: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
  }
  _count: { views: number; saves: number }
}

export default function StoriesPage() {
  const { status } = useSession()
  const router = useRouter()
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [active, setActive] = useState<Story | null>(null)
  const [saving, setSaving] = useState(false)

  const loadStories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/stories?limit=60', { cache: 'no-store' })
      const data = await response.json()
      if (response.status === 401) {
        router.replace('/login')
        return
      }
      if (!response.ok || !data.success) throw new Error(data.message || 'Gagal memuat Story')
      setStories(data.stories || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login')
    if (status === 'authenticated') void loadStories()
  }, [status, router, loadStories])

  async function openStory(story: Story) {
    setActive(story)
    try {
      const response = await fetch(`/api/stories/${encodeURIComponent(story.id)}/view`, { method: 'POST' })
      const data = await response.json()
      if (response.ok && data.success && data.viewed) {
        setStories(current => current.map(item =>
          item.id === story.id
            ? { ...item, hasViewed: true, _count: { ...item._count, views: data.viewCount ?? item._count.views } }
            : item
        ))
      }
    } catch {
      // Story tetap dapat ditampilkan meskipun pencatatan tayangan gagal.
    }
  }

  async function toggleSave() {
    if (!active || saving) return
    setSaving(true)
    try {
      const response = await fetch(`/api/stories/${encodeURIComponent(active.id)}/save`, {
        method: active.isSaved ? 'DELETE' : 'POST',
      })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.message || 'Gagal menyimpan Story')
      const updated = { ...active, isSaved: !active.isSaved }
      setActive(updated)
      setStories(current => current.map(item =>
        item.id === active.id
          ? { ...item, isSaved: updated.isSaved, _count: { ...item._count, saves: Math.max(0, item._count.saves + (updated.isSaved ? 1 : -1)) } }
          : item
      ))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan Story')
    } finally {
      setSaving(false)
    }
  }

  const groups = Array.from(
    stories.reduce((map, story) => {
      const list = map.get(story.user.id) || []
      list.push(story)
      map.set(story.user.id, list)
      return map
    }, new Map<string, Story[]>()).entries()
  )

  return (
    <main className="min-h-screen bg-[#192838] px-4 pb-28 pt-20 text-[#F5F7FB] sm:px-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div>
            <Link href="/discover" className="mb-2 inline-flex items-center gap-2 text-xs text-[#A8C9EE]/70">
              <ArrowLeft size={14} /> Discover
            </Link>
            <h1 className="text-2xl font-bold">Stories</h1>
            <p className="mt-1 text-xs text-white/45">Cerita komunitas yang tayang selama 24 jam.</p>
          </div>
          <Link href="/discover/stories/create" className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#A8C9EE] px-3 text-xs font-semibold text-[#192838]">
            <Plus size={16} /> Buat Story
          </Link>
        </header>

        <section className="mb-5 rounded-2xl border border-[#A8C9EE]/10 bg-[#22364B]/80 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">Story terbaru</h2>
              <p className="mt-1 text-xs text-white/40">Story akan hilang dari feed setelah 24 jam.</p>
            </div>
            <button onClick={loadStories} disabled={loading} className="rounded-lg p-2 text-[#A8C9EE] disabled:opacity-40" aria-label="Muat ulang">
              <RefreshCw size={17} />
            </button>
          </div>
          <Link href="/settings/story-archive" className="mt-3 inline-flex text-xs text-[#A8C9EE] hover:text-white">
            Buka arsip Story
          </Link>
        </section>

        {error && (
          <div className="mb-4 rounded-xl border border-red-300/20 bg-red-300/[0.06] p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20 text-[#A8C9EE]">
            <Loader2 className="animate-spin" />
          </div>
        ) : groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#A8C9EE]/20 bg-[#22364B]/50 px-5 py-16 text-center">
            <div className="text-sm font-semibold">Belum ada Story</div>
            <p className="mt-2 text-xs text-white/45">Jadilah yang pertama membagikan cerita.</p>
            <Link href="/discover/stories/create" className="mt-5 inline-flex rounded-xl bg-[#A8C9EE] px-4 py-2.5 text-xs font-semibold text-[#192838]">
              Buat Story pertama
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {groups.map(([userId, items]) => {
              const first = items[0]
              return (
                <section key={userId} className="rounded-2xl border border-[#A8C9EE]/10 bg-[#22364B]/80 p-3">
                  <button onClick={() => openStory(first)} className="w-full text-left">
                    <div className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 p-1 ${items.every(item => item.hasViewed) ? 'border-white/20' : 'border-[#A8C9EE]'}`}>
                      {first.user.avatar ? (
                        <img src={first.user.avatar} alt="" className="h-full w-full rounded-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center rounded-full bg-[#304963] text-lg font-semibold">
                          {(first.user.displayName || first.user.username).charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-center text-xs font-semibold">
                      {first.user.displayName || first.user.username}
                    </p>
                    <p className="mt-1 text-center text-[10px] text-white/40">
                      {items.length} Story
                    </p>
                  </button>
                  <div className="mt-3 grid grid-cols-3 gap-1">
                    {items.slice(0, 3).map(item => (
                      <button key={item.id} onClick={() => openStory(item)} className="aspect-[3/4] overflow-hidden rounded-lg bg-[#152332]">
                        {item.mediaType === 'VIDEO' ? (
                          <video src={item.mediaUrl} muted playsInline className="h-full w-full object-cover" />
                        ) : (
                          <img src={item.mediaUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </div>

      {active && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95 p-3">
          <section className="relative flex h-[min(88vh,760px)] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#172535]">
            <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent p-4">
              <div className="flex min-w-0 items-center gap-2">
                {active.user.avatar ? (
                  <img src={active.user.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#304963] text-sm">
                    {(active.user.displayName || active.user.username).charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{active.user.displayName || active.user.username}</p>
                  <p className="text-[10px] text-white/60">{new Date(active.createdAt).toLocaleString('id-ID')}</p>
                </div>
              </div>
              <button onClick={() => setActive(null)} aria-label="Tutup Story" className="rounded-full bg-black/30 p-2 text-white">
                <X size={19} />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center bg-black">
              {active.mediaType === 'VIDEO' ? (
                <video src={active.mediaUrl} controls autoPlay playsInline className="max-h-full max-w-full object-contain" />
              ) : (
                <img src={active.mediaUrl} alt={active.caption || 'Story'} className="max-h-full max-w-full object-contain" />
              )}
            </div>

            {active.caption && (
              <p className="bg-[#172535] px-4 py-3 text-sm leading-6 text-white/85">{active.caption}</p>
            )}

            <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
              <span className="inline-flex items-center gap-2 text-xs text-white/50">
                <Eye size={15} /> {active._count.views} tayangan
              </span>
              {active.allowSave && active.user.id !== undefined && (
                <button onClick={toggleSave} disabled={saving} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-[#C5DDF0] disabled:opacity-40">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Bookmark size={14} />}
                  {active.isSaved ? 'Tersimpan' : 'Simpan'}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
    
