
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
  Gift,
  ArrowUpRight,
} from 'lucide-react'

type Post = {
  id: string
  content: string | null
  mediaUrls: string[]
  type: string
  createdAt: string
  isLiked: boolean
  isBookmarked: boolean
  sharingGiveaway: {
    id: string
    status: string
  } | null
  _count: {
    likes: number
    comments: number
  }
  user: {
    id: string
    username: string
    displayName: string | null
    avatar: string | null
  }
}

const tabs = [
  { id: 'for-you', label: 'For You' },
  { id: 'following', label: 'Following' },
  { id: 'popular', label: 'Popular' },
]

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

      if (!response.ok) {
        throw new Error('Gagal memperbarui suka')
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

      if (!response.ok) {
        throw new Error('Gagal memperbarui bookmark')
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

  return (
    <main className="min-h-screen bg-[#111b29] px-4 pb-24 pt-24 text-white sm:px-6">
      <div className="mx-auto max-w-2xl">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div>
            <Link
              href="/discover"
              className="mb-2 inline-block text-xs text-sky-300/70"
            >
              Discover
            </Link>
            <h1 className="text-2xl font-bold">Posts</h1>
            <p className="mt-1 text-xs text-white/45">
              Cerita dan aktivitas komunitas Ellaria.
            </p>
          </div>

          <Link
            href="/discover/posts/create"
            className="flex h-10 items-center gap-2 rounded-xl bg-sky-400 px-3 text-sm font-semibold text-slate-950"
          >
            <Plus size={17} />
            Buat
          </Link>
        </header>

        <nav className="mb-5 flex gap-2 rounded-2xl border border-white/10 bg-white/[0.035] p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFeed(tab.id)}
              className={`flex-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                feed === tab.id
                  ? 'bg-sky-300 text-slate-950'
                  : 'text-white/55 hover:bg-white/[0.06]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {error && (
          <div className="mb-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">
            {error}
            <button
              onClick={loadPosts}
              className="ml-2 underline"
            >
              Coba lagi
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]"
              />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-14 text-center">
            <ImageIcon
              size={30}
              className="mx-auto mb-3 text-sky-200/60"
            />
            <h2 className="font-semibold">Belum ada postingan</h2>
            <p className="mt-2 text-xs text-white/45">
              Jadilah yang pertama berbagi sesuatu di Ellaria.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const isGiveaway = post.type === 'SHOP_SHARE'
              const giveawayUrl = post.sharingGiveaway?.id
                ? `/discover/sharing/${post.sharingGiveaway.id}`
                : '/discover/sharing'

              return (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#192638] shadow-sm"
                >
                  <div className="flex items-center gap-3 p-4">
                    {post.user.avatar ? (
                      <img
                        src={post.user.avatar}
                        alt=""
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-300/10 font-semibold text-sky-200">
                        {(post.user.displayName || post.user.username)
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {post.user.displayName || post.user.username}
                      </p>
                      <p className="text-xs text-white/40">
                        @{post.user.username} ·{' '}
                        {new Date(post.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {isGiveaway && (
                    <div className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl border border-sky-200/15 bg-sky-200/[0.06] p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-200/[0.1] text-sky-200">
                          <Gift size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-sky-200">
                            Sharing Giveaway
                          </p>
                          <p className="mt-0.5 text-[10px] text-white/45">
                            Item dibagikan melalui sistem klaim Ellaria.
                          </p>
                        </div>
                      </div>

                      <Link
                        href={giveawayUrl}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-sky-200/[0.1] px-2.5 py-2 text-[10px] font-semibold text-sky-200 transition hover:bg-sky-200/[0.16]"
                      >
                        Lihat
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  )}

                  {post.content && (
                    <p className="whitespace-pre-wrap px-4 pb-4 text-sm leading-6 text-white/85">
                      {post.content}
                    </p>
                  )}

                  {post.mediaUrls.length > 0 && (
                    <div className="grid grid-cols-1 gap-1">
                      {post.mediaUrls.map((url, index) => (
                        <img
                          key={`${post.id}-${index}`}
                          src={url}
                          alt="Media postingan"
                          loading="lazy"
                          className="max-h-[520px] w-full bg-black/20 object-contain"
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-5 border-t border-white/[0.07] px-4 py-3">
                    <button
                      disabled={busyId === post.id}
                      onClick={() => toggleLike(post.id, post.isLiked)}
                      className={`flex items-center gap-2 text-xs ${
                        post.isLiked ? 'text-pink-300' : 'text-white/55'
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
                      className="flex items-center gap-2 text-xs text-white/55"
                    >
                      <MessageCircle size={18} />
                      {post._count.comments}
                    </Link>

                    <button
                      disabled={busyId === post.id}
                      onClick={() =>
                        toggleBookmark(post.id, post.isBookmarked)
                      }
                      className={`ml-auto ${
                        post.isBookmarked
                          ? 'text-sky-300'
                          : 'text-white/55'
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
            onClick={loadPosts}
            className="mx-auto mt-6 flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs text-white/55"
          >
            <RefreshCw size={14} />
            Muat ulang
          </button>
        )}
      </div>
    </main>
  )
}
    
