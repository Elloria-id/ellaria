
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import {
  ArrowLeft,
  Archive,
  Clock,
  Eye,
  Bookmark,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
  Video,
  RefreshCw,
  Trash2,
  RotateCw,
  CheckCircle2,
} from 'lucide-react'

type ArchivedStory = {
  id: string
  mediaUrl: string
  mediaType: 'IMAGE' | 'VIDEO'
  caption: string | null
  visibility: 'PUBLIC' | 'FOLLOWERS' | 'PRIVATE'
  createdAt: string
  expiresAt: string
  _count?: {
    views: number
    saves: number
  }
}

export default function StoryArchivePage() {
  const router = useRouter()
  const { status } = useSession()

  const [stories, setStories] = useState<ArchivedStory[]>([])
  const [loading, setLoading] = useState(true)
  const [enabled, setEnabled] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [publishingId, setPublishingId] = useState<string | null>(null)

  const loadArchive = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/stories/archive', {
        cache: 'no-store',
      })

      const result = await response.json()

      if (response.status === 401) {
        router.replace('/login')
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal memuat arsip Story.')
      }

      setEnabled(result.enabled === true)
      setStories(
        Array.isArray(result.stories) ? result.stories : []
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memuat arsip.'
      )
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
      return
    }

    if (status === 'authenticated') {
      loadArchive()
    }
  }, [status, router, loadArchive])

  async function republishStory(story: ArchivedStory) {
    const confirmed = window.confirm(
      'Terbitkan ulang Story ini? Story baru akan tampil selama 24 jam dengan pengaturan audiens yang sama. Story lama tetap tersimpan di arsip.'
    )

    if (!confirmed) return

    setPublishingId(story.id)
    setError('')
    setNotice('')

    try {
      const response = await fetch(
        `/api/stories/${encodeURIComponent(story.id)}/archive`,
        { method: 'POST' }
      )

      const result = await response.json()

      if (response.status === 401) {
        router.replace('/login')
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal menerbitkan ulang Story.'
        )
      }

      setNotice(
        'Story berhasil diterbitkan ulang dan akan tayang selama 24 jam.'
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menerbitkan ulang Story.'
      )
    } finally {
      setPublishingId(null)
    }
  }

  async function deleteStory(story: ArchivedStory) {
    const confirmed = window.confirm(
      'Hapus Story ini secara permanen? Tindakan ini tidak dapat dibatalkan.'
    )

    if (!confirmed) return

    setDeletingId(story.id)
    setError('')
    setNotice('')

    try {
      const response = await fetch(
        `/api/stories/${encodeURIComponent(story.id)}/archive`,
        { method: 'DELETE' }
      )

      const result = await response.json()

      if (response.status === 401) {
        router.replace('/login')
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal menghapus Story.')
      }

      setStories((current) =>
        current.filter((item) => item.id !== story.id)
      )

      setNotice('Story berhasil dihapus dari arsip.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menghapus Story.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  function formatDate(value: string) {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return 'Tanggal tidak tersedia'
    }

    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  function visibilityLabel(
    visibility: ArchivedStory['visibility']
  ) {
    if (visibility === 'PRIVATE') return 'Pribadi'
    if (visibility === 'FOLLOWERS') return 'Pengikut'
    return 'Publik'
  }

  const isBusy = deletingId !== null || publishingId !== null

  if (status === 'loading' || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#18212c] px-4 text-white">
        <div className="flex items-center gap-3 text-sm text-white/55">
          <Loader2 className="h-5 w-5 animate-spin text-sky-200" />
          Memuat arsip Story...
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#18212c] px-4 pb-24 pt-8 text-white sm:px-6 md:pb-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/settings"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#222e3b]/80 px-4 py-2 text-sm text-white/65 transition-colors hover:border-sky-200/30 hover:text-sky-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>

          <button
            type="button"
            onClick={loadArchive}
            disabled={loading || isBusy}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#222e3b]/80 px-4 py-2 text-sm text-white/65 transition-colors hover:border-sky-200/30 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Muat ulang
          </button>
        </div>

        <header className="mb-7">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-200/20 bg-sky-200/10 text-sky-200">
            <Archive className="h-6 w-6" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Arsip Story
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-white/55">
            Kumpulan Story milikmu yang sudah melewati masa tayangnya.
            Hanya kamu yang dapat melihat arsip ini.
          </p>
        </header>

        {notice && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-sky-200/20 bg-sky-200/[0.06] p-4 text-sm text-sky-100">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{notice}</p>
          </div>
        )}

        {!enabled && (
          <div className="mb-6 rounded-2xl border border-amber-200/20 bg-[#222e3b]/80 p-5">
            <h2 className="text-sm font-semibold text-amber-200">
              Arsip Story sedang nonaktif
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/55">
              Story yang kedaluwarsa tidak akan dikumpulkan selama
              fitur arsip dinonaktifkan.
            </p>

            <Link
              href="/settings/profile"
              className="mt-4 inline-flex text-sm font-semibold text-sky-200 transition-colors hover:text-white"
            >
              Buka pengaturan profil
            </Link>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-300/20 bg-red-400/[0.06] p-4 text-sm text-red-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p>{error}</p>
              <button
                type="button"
                onClick={loadArchive}
                className="mt-2 font-semibold underline underline-offset-4"
              >
                Coba lagi
              </button>
            </div>
          </div>
        )}

        {enabled && !error && stories.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#222e3b]/55 px-5 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-sky-200/60">
              <Archive className="h-6 w-6" />
            </div>

            <h2 className="text-base font-semibold text-white/85">
              Belum ada Story di arsip
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-white/45">
              Story yang sudah kedaluwarsa akan muncul di sini
              ketika fitur arsip aktif.
            </p>
          </div>
        )}

        {enabled && stories.length > 0 && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-white/55">
                {stories.length} Story tersimpan
              </p>
              <span className="text-xs text-white/35">
                Terbaru lebih dahulu
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {stories.map((story) => {
                const isDeleting = deletingId === story.id
                const isPublishing = publishingId === story.id

                return (
                  <article
                    key={story.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#222e3b]/75 shadow-lg shadow-black/10"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#101923]">
                      {story.mediaType === 'VIDEO' ? (
                        <video
                          src={story.mediaUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={story.mediaUrl}
                          alt={story.caption || 'Story arsip'}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}

                      <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full border border-white/10 bg-[#101923]/85 px-2 py-1 text-[10px] text-white/85">
                        {story.mediaType === 'VIDEO' ? (
                          <Video className="h-3 w-3" />
                        ) : (
                          <ImageIcon className="h-3 w-3" />
                        )}
                        {story.mediaType === 'VIDEO' ? 'Video' : 'Foto'}
                      </div>
                    </div>

                    <div className="space-y-3 p-3">
                      {story.caption && (
                        <p className="line-clamp-2 text-xs leading-5 text-white/75">
                          {story.caption}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-[11px] text-white/45">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {story._count?.views ?? 0}
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <Bookmark className="h-3 w-3" />
                          {story._count?.saves ?? 0}
                        </span>
                      </div>

                      <div className="border-t border-white/10 pt-2">
                        <p className="text-[11px] text-white/45">
                          {visibilityLabel(story.visibility)}
                        </p>

                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] leading-4 text-white/45">
                          <Clock className="h-3 w-3 shrink-0" />
                          {formatDate(story.createdAt)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => republishStory(story)}
                        disabled={isBusy}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200/20 bg-sky-200/10 px-3 py-2.5 text-xs font-semibold text-sky-100 transition-colors hover:border-sky-200/40 hover:bg-sky-200/15 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isPublishing ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RotateCw className="h-4 w-4" />
                        )}
                        {isPublishing ? 'Menerbitkan...' : 'Terbitkan ulang'}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteStory(story)}
                        disabled={isBusy}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-300/15 bg-red-400/[0.05] px-3 py-2.5 text-xs font-semibold text-red-200 transition-colors hover:border-red-300/30 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        {isDeleting ? 'Menghapus...' : 'Hapus permanen'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
    
