
'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Heart,
  MessageCircle,
  Bookmark,
  RefreshCw,
  Plus,
  Image as ImageIcon,
  Compass,
  Users,
  TrendingUp,
  Share2,
  Gift,
} from 'lucide-react'

type Post = {
  id: string
  content: string | null
  mediaUrls: string[]
  type: string
  createdAt: string
  isLiked: boolean
  isBookmarked: boolean
  user: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
  }
  _count: {
    likes: number
    comments: number
  }
  sharingGiveaway?: {
    id: string
    status: string
  } | null
}

const tabs = [
  { id: 'for-you', label: 'For You', icon: Compass },
  { id: 'following', label: 'Following', icon: Users },
  { id: 'popular', label: 'Popular', icon: TrendingUp },
]

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function PostsPage() {
  const [feed, setFeed] = useState('for-you')
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  const loadPosts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `/api/posts?feed=${feed}&limit=20`,
        { cache: 'no-store' }
      )
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal memuat postingan')
      }

      setPosts(data.posts || [])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Terjadi kesalahan'
      )
    } finally {
      setLoading(false)
    }
  }, [feed])

  useEffect(() => {
    loadPosts()
  }, [loadPosts])

  async function toggleLike(postId: string, liked: boolean) {
    if (busyId) return

    setBusyId(postId)

    try {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: liked ? 'DELETE' : 'POST',
      })

      const data = await response.json().catch(() => null)

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Gagal memperbarui suka')
      }

      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                isLiked: !liked,
                _count: {
                  ...post._count,
                  likes: Math.max(
                    0,
                    post._count.likes + (liked ? -1 : 1)
                  ),
                },
              }
            : post
        )
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Terjadi kesalahan'
      )
    } finally {
      setBusyId('')
    }
  }

  async function toggleBookmark(postId: string, bookmarked: boolean) {
    if (busyId) return

    setBusyId(postId)

    try {
      const response = await fetch(
        `/api/posts/${postId}/bookmark`,
        { method: bookmarked ? 'DELETE' : 'POST' }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Gagal memperbarui bookmark')
      }

      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? { ...post, isBookmarked: !bookmarked }
            : post
        )
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Terjadi kesalahan'
      )
    } finally {
      setBusyId('')
    }
  }

  async function sharePost(post: Post) {
    const url = `${window.location.origin}/discover/posts/${post.id}`

    try {
      if (navigator.share) {
        await navigator.share({
          title: `Postingan ${post.user.displayName || post.user.username}`,
          text: post.content || 'Lihat postingan di Ellaria',
          url,
        })
      } else {
        await navigator.clipboard.writeText(url)
        setError('Link postingan berhasil disalin.')
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
      setError('Tidak dapat membagikan postingan.')
    }
  }

  return (
    <main className="min-h-screen bg-[#192838] px-3 pb-28 pt-24 text-[#F5F7FB] sm:px-6">
      <div className="mx-auto max-w-2xl">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <Link
              href="/discover"
              className="mb-2 inline-flex items-center gap-1.5 text-xs text-sky-200/75 transition hover:text-sky-200"
            >
              <Compass size={13} />
              Discover
            </Link>

            <h1 className="text-2xl font-bold tracking-tight">
              Posts
            </h1>

            <p className="mt-1 text-xs text-white/50">
              Cerita dan aktivitas komunitas Ellaria.
            </p>
          </div>

          <Link
            href="/discover/posts/create"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#A8C9EE] px-3 text-xs font-semibold text-[#192838] transition hover:bg-[#C0D8F3]"
          >
            <Plus size={16} />
            Buat
          </Link>
        </header>

        <section className="mb-5 rounded-2xl border border-sky-100/10 bg-[#22364B]/80 p-1.5">
          <nav className="grid grid-cols-3 gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const active = feed === tab.id

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeed(tab.id)}
                  aria-pressed={active}
                  className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition ${
                    active
                      ? 'border border-sky-200/20 bg-sky-200/15 text-sky-200'
                      : 'text-white/50 hover:bg-white/[0.045] hover:text-white/80'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </section>

        {error && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-300/15 bg-red-300/[0.07] p-3 text-xs text-red-200">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadPosts}
              className="shrink-0 underline underline-offset-2"
            >
              Coba lagi
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-sky-100/10 bg-[#22364B] p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-white/[0.07]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-28 rounded bg-white/[0.07]" />
                    <div className="h-2.5 w-20 rounded bg-white/[0.05]" />
                  </div>
                </div>
                <div className="mt-5 h-3 w-full rounded bg-white/[0.06]" />
                <div className="mt-2 h-3 w-3/4 rounded bg-white/[0.06]" />
                <div className="mt-5 h-28 rounded-xl bg-white/[0.04]" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-sky-100/10 bg-[#22364B]/80 px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-200/10 bg-sky-200/[0.07]">
              <ImageIcon size={25} className="text-sky-200/70" />
            </div>

            <h2 className="font-semibold">
              Belum ada postingan
            </h2>

            <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-white/50">
              Belum ada aktivitas di bagian ini. Kamu bisa memulai
              percakapan pertama di komunitas Ellaria.
            </p>

            <Link
              href="/discover/posts/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#A8C9EE] px-4 py-2.5 text-xs font-semibold text-[#192838] transition hover:bg-[#C0D8F3]"
            >
              <Plus size={15} />
              Buat postingan
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const isGiveaway = post.type === 'SHOP_SHARE'

              return (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-2xl border border-sky-100/10 bg-[#22364B]/95 shadow-[0_8px_25px_rgba(0,0,0,0.12)]"
                >
                  <div className="flex items-center gap-3 p-4">
                    <Link
                      href={`/profile/${post.user.username}`}
                      className="shrink-0"
                      aria-label={`Profil ${post.user.username}`}
                    >
                      {post.user.avatar ? (
                        <img
                          src={post.user.avatar}
                          alt=""
                          loading="lazy"
                          className="h-10 w-10 rounded-full border border-white/10 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-sky-200/10 bg-sky-200/[0.09] font-semibold text-sky-200">
                          {(post.user.displayName || post.user.username)
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/profile/${post.user.username}`}
                        className="block truncate text-sm font-semibold transition hover:text-sky-200"
                      >
                        {post.user.displayName || post.user.username}
                      </Link>

                      <p className="mt-0.5 truncate text-[11px] text-white/45">
                        @{post.user.username}
                        {formatDate(post.createdAt) && (
                          <> · {formatDate(post.createdAt)}</>
                        )}
                      </p>
                    </div>
                  </div>

                  {isGiveaway && (
                    <div className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl border border-sky-200/15 bg-sky-200/[0.055] p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-200/[0.1] text-sky-200">
                          <Gift size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-sky-200">
                            Sharing Giveaway
                          </p>
                          <p className="mt-0.5 text-[10px] text-white/50">
                            Item dibagikan melalui sistem klaim Ellaria.
                          </p>
                        </div>
                      </div>

                      <Link
                        href="/discover/sharing"
                        className="shrink-0 rounded-lg border border-sky-200/15 bg-sky-200/[0.08] px-2.5 py-2 text-[10px] font-semibold text-sky-200 transition hover:bg-sky-200/[0.14]"
                      >
                        Lihat
                      </Link>
                    </div>
                  )}

                  {post.content && (
                    <p className="whitespace-pre-wrap break-words px-4 pb-4 text-sm leading-7 text-white/85">
                      {post.content}
                    </p>
                  )}

                  {post.mediaUrls.length > 0 && (
                    <div
                      className={`grid gap-1 overflow-hidden ${
                        post.mediaUrls.length > 1
                          ? 'grid-cols-2'
                          : 'grid-cols-1'
                      }`}
                    >
                      {post.mediaUrls.map((url, index) => (
                        <img
                          key={`${post.id}-${index}`}
                          src={url}
                          alt={`Media postingan ${index + 1}`}
                          loading="lazy"
                          className={`w-full bg-black/20 object-contain ${
                            post.mediaUrls.length === 1
                              ? 'max-h-[520px]'
                              : 'aspect-square max-h-64'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/[0.07] px-4 py-3.5">
                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() => toggleLike(post.id, post.isLiked)}
                      aria-label={post.isLiked ? 'Batalkan suka' : 'Sukai postingan'}
                      className={`flex items-center gap-2 text-xs transition disabled:opacity-40 ${
                        post.isLiked
                          ? 'text-pink-300'
                          : 'text-white/60 hover:text-pink-200'
                      }`}
                    >
                      <Heart
                        size={18}
                        fill={post.isLiked ? 'currentColor' : 'none'}
                      />
                      {post._count.likes}
                    </button>

                    <Link
                      href={`/discover/posts/${post.id}`}
                      className="flex items-center gap-2 text-xs text-white/60 transition hover:text-sky-200"
                    >
                      <MessageCircle size={18} />
                      {post._count.comments}
                    </Link>

                    <button
                      type="button"
                      onClick={() => sharePost(post)}
                      className="flex items-center gap-2 text-xs text-white/60 transition hover:text-sky-200"
                    >
                      <Share2 size={17} />
                      Bagikan
                    </button>

                    <button
                      type="button"
                      disabled={busyId === post.id}
                      onClick={() =>
                        toggleBookmark(post.id, post.isBookmarked)
                      }
                      aria-label={post.isBookmarked ? 'Hapus bookmark' : 'Simpan postingan'}
                      className={`ml-auto transition disabled:opacity-40 ${
                        post.isBookmarked
                          ? 'text-sky-300'
                          : 'text-white/60 hover:text-sky-200'
                      }`}
                    >
                      <Bookmark
                        size={18}
                        fill={post.isBookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {!loading && posts.length > 0 && (
          <button
            type="button"
            onClick={loadPosts}
            className="mx-auto mt-6 flex items-center gap-2 rounded-xl border border-sky-100/10 bg-[#22364B]/80 px-4 py-2.5 text-xs font-medium text-white/60 transition hover:border-sky-200/20 hover:text-sky-200"
          >
            <RefreshCw size={14} />
            Muat ulang
          </button>
        )}
      </div>
    </main>
  )
}
      
