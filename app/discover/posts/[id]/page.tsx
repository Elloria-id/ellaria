
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Heart,
  MessageCircle,
  Send,
  ArrowLeft,
  Bookmark,
  Pencil,
  Trash2,
  X,
  Check,
} from 'lucide-react'
import ReportButton from '../report-button'
import ShareButton from '../share-button'

type User = {
  id: string
  username: string
  displayName: string | null
  avatar: string | null
}

type Comment = {
  id: string
  content: string
  createdAt: string
  isLiked: boolean
  isOwner: boolean
  _count: {
    likes: number
    replies?: number
  }
  user: User
  replies?: Comment[]
}

type Post = {
  id: string
  content: string | null
  mediaUrls: string[]
  createdAt: string
  isLiked: boolean
  isBookmarked: boolean
  isOwner: boolean
  _count: {
    likes: number
    comments: number
  }
  user: User
}

export default function PostDetailPage() {
  const params = useParams()
  const router = useRouter()
  const postId = params.id as string

  const [post, setPost] = useState<Post | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [content, setContent] = useState('')
  const [replyTo, setReplyTo] = useState<Comment | null>(null)

  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentContent, setEditingCommentContent] = useState('')
  const [savingComment, setSavingComment] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [postRes, commentRes] = await Promise.all([
        fetch(`/api/posts/${postId}`, { cache: 'no-store' }),
        fetch(`/api/posts/${postId}/comments`, { cache: 'no-store' }),
      ])

      const postData = await postRes.json()
      const commentData = await commentRes.json()

      if (!postRes.ok || !postData.success) {
        throw new Error(postData.message || 'Postingan tidak tersedia')
      }

      if (!commentRes.ok || !commentData.success) {
        throw new Error(commentData.message || 'Gagal memuat komentar')
      }

      setPost(postData.post)
      setComments(commentData.comments || [])
      setEditContent(postData.post.content || '')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }, [postId])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function submitComment() {
    if (!content.trim() || sending) return

    setSending(true)
    setError('')

    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          parentId: replyTo?.id || null,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal mengirim komentar')
      }

      setContent('')
      setReplyTo(null)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setSending(false)
    }
  }

  async function saveEdit() {
    if (!post || savingEdit) return

    setSavingEdit(true)
    setError('')

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editContent }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal mengedit postingan')
      }

      setEditing(false)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengedit postingan')
    } finally {
      setSavingEdit(false)
    }
  }

  async function deletePost() {
    if (!post || deleting) return

    if (!window.confirm('Yakin ingin menghapus postingan ini? Tindakan ini tidak dapat dibatalkan.')) {
      return
    }

    setDeleting(true)
    setError('')

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal menghapus postingan')
      }

      router.replace('/discover/posts')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus postingan')
      setDeleting(false)
    }
  }

  async function saveCommentEdit(commentId: string) {
    if (!editingCommentContent.trim() || savingComment) return

    setSavingComment(true)
    setError('')

    try {
      const response = await fetch(`/api/posts/comments/${commentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editingCommentContent.trim() }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal mengedit komentar')
      }

      setEditingCommentId(null)
      setEditingCommentContent('')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengedit komentar')
    } finally {
      setSavingComment(false)
    }
  }

  async function deleteComment(commentId: string) {
    if (deletingCommentId) return

    if (!window.confirm('Yakin ingin menghapus komentar ini?')) return

    setDeletingCommentId(commentId)
    setError('')

    try {
      const response = await fetch(`/api/posts/comments/${commentId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal menghapus komentar')
      }

      if (replyTo?.id === commentId) setReplyTo(null)
      if (editingCommentId === commentId) setEditingCommentId(null)

      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus komentar')
    } finally {
      setDeletingCommentId(null)
    }
  }

  async function togglePostLike() {
    if (!post) return

    const liked = post.isLiked

    setPost({
      ...post,
      isLiked: !liked,
      _count: {
        ...post._count,
        likes: Math.max(0, post._count.likes + (liked ? -1 : 1)),
      },
    })

    try {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: liked ? 'DELETE' : 'POST',
      })

      if (!response.ok) throw new Error()
    } catch {
      await loadData()
    }
  }

  async function toggleBookmark() {
    if (!post) return

    const bookmarked = post.isBookmarked

    setPost({ ...post, isBookmarked: !bookmarked })

    try {
      const response = await fetch(`/api/posts/${postId}/bookmark`, {
        method: bookmarked ? 'DELETE' : 'POST',
      })

      if (!response.ok) throw new Error()
    } catch {
      await loadData()
    }
  }

  async function toggleCommentLike(commentId: string, liked: boolean) {
    try {
      const response = await fetch(`/api/posts/comments/${commentId}/like`, {
        method: liked ? 'DELETE' : 'POST',
      })

      if (!response.ok) throw new Error()
      await loadData()
    } catch {
      setError('Gagal memperbarui suka komentar')
    }
  }

  function renderComment(comment: Comment, isReply = false) {
    const isEditingThis = editingCommentId === comment.id

    return (
      <div key={comment.id} className={isReply ? 'ml-8 mt-3' : 'mt-5'}>
        <div className="flex items-start gap-3">
          {comment.user.avatar ? (
            <img
              src={comment.user.avatar}
              alt=""
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-200/10 text-sm font-semibold text-sky-200">
              {comment.user.username.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="rounded-2xl bg-white/[0.045] p-3">
              <p className="text-xs font-semibold">
                {comment.user.displayName || comment.user.username}
              </p>

              {isEditingThis ? (
                <div className="mt-2">
                  <textarea
                    value={editingCommentContent}
                    onChange={(event) => setEditingCommentContent(event.target.value)}
                    maxLength={2000}
                    rows={3}
                    className="w-full resize-y rounded-xl border border-white/10 bg-black/20 p-2 text-sm leading-6 outline-none focus:border-sky-300/50"
                  />

                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditingCommentId(null)
                        setEditingCommentContent('')
                      }}
                      disabled={savingComment}
                      className="rounded-lg px-3 py-2 text-xs text-white/60 hover:bg-white/10"
                    >
                      Batal
                    </button>

                    <button
                      onClick={() => saveCommentEdit(comment.id)}
                      disabled={!editingCommentContent.trim() || savingComment}
                      className="flex items-center gap-1 rounded-lg bg-sky-300 px-3 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
                    >
                      <Check size={13} />
                      {savingComment ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-white/75">
                  {comment.content}
                </p>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-4 px-2 text-xs text-white/45">
              <button
                onClick={() => toggleCommentLike(comment.id, comment.isLiked)}
                className={comment.isLiked ? 'text-pink-300' : ''}
              >
                <span className="inline-flex items-center gap-1">
                  <Heart size={14} fill={comment.isLiked ? 'currentColor' : 'none'} />
                  {comment._count.likes}
                </span>
              </button>

              {!isReply && (
                <button onClick={() => setReplyTo(comment)}>
                  Balas
                </button>
              )}

              {!comment.isOwner && !isEditingThis && (
                <ReportButton targetType="POST_COMMENT" targetId={comment.id} />
              )}

              {comment.isOwner && !isEditingThis && (
                <>
                  <button
                    onClick={() => {
                      setEditingCommentId(comment.id)
                      setEditingCommentContent(comment.content)
                    }}
                    className="inline-flex items-center gap-1 hover:text-sky-300"
                  >
                    <Pencil size={12} />
                    Edit
                  </button>

                  <button
                    onClick={() => deleteComment(comment.id)}
                    disabled={deletingCommentId === comment.id}
                    className="inline-flex items-center gap-1 hover:text-red-300 disabled:opacity-40"
                  >
                    <Trash2 size={12} />
                    {deletingCommentId === comment.id ? 'Menghapus...' : 'Hapus'}
                  </button>
                </>
              )}
            </div>

            {comment.replies?.map((reply) => renderComment(reply, true))}
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#111b29] px-4 pt-24 text-white">
        <div className="mx-auto max-w-2xl animate-pulse space-y-4">
          <div className="h-32 rounded-2xl bg-white/[0.06]" />
          <div className="h-48 rounded-2xl bg-white/[0.06]" />
        </div>
      </main>
    )
  }

  if (!post) {
    return (
      <main className="min-h-screen bg-[#111b29] px-4 pt-24 text-white">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm text-white/60">
            {error || 'Postingan tidak ditemukan'}
          </p>

          <Link
            href="/discover/posts"
            className="mt-4 inline-block text-sm text-sky-300"
          >
            Kembali ke Posts
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#111b29] px-4 pb-24 pt-24 text-white sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/discover/posts"
          className="mb-5 inline-flex items-center gap-2 text-sm text-white/60"
        >
          <ArrowLeft size={17} />
          Kembali
        </Link>

        {error && (
          <p className="mb-4 rounded-xl bg-red-400/10 p-3 text-xs text-red-200">
            {error}
          </p>
        )}

        <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#192638]">
          <div className="flex items-center gap-3 p-4">
            {post.user.avatar ? (
              <img
                src={post.user.avatar}
                alt=""
                className="h-11 w-11 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-200/10 font-semibold text-sky-200">
                {post.user.username.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {post.user.displayName || post.user.username}
              </p>
              <p className="text-xs text-white/40">
                @{post.user.username} · {new Date(post.createdAt).toLocaleDateString('id-ID')}
              </p>
            </div>

            {!post.isOwner && (
              <ReportButton targetType="POST" targetId={post.id} />
            )}

            {post.isOwner && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditContent(post.content || '')
                    setEditing((value) => !value)
                  }}
                  disabled={deleting || savingEdit}
                  aria-label="Edit postingan"
                  className="rounded-xl p-2 text-white/60 transition hover:bg-white/10 hover:text-sky-300 disabled:opacity-40"
                >
                  {editing ? <X size={18} /> : <Pencil size={18} />}
                </button>

                <button
                  onClick={deletePost}
                  disabled={deleting || savingEdit}
                  aria-label="Hapus postingan"
                  className="rounded-xl p-2 text-white/60 transition hover:bg-red-400/10 hover:text-red-300 disabled:opacity-40"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>

          {editing ? (
            <div className="px-4 pb-4">
              <textarea
                value={editContent}
                onChange={(event) => setEditContent(event.target.value)}
                maxLength={5000}
                rows={5}
                placeholder="Tulis sesuatu..."
                className="w-full resize-y rounded-xl border border-white/10 bg-black/20 p-3 text-sm leading-7 outline-none focus:border-sky-300/50"
              />

              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-white/35">
                  {editContent.length}/5000
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditing(false)
                      setEditContent(post.content || '')
                    }}
                    disabled={savingEdit}
                    className="rounded-xl px-3 py-2 text-xs text-white/60 hover:bg-white/10"
                  >
                    Batal
                  </button>

                  <button
                    onClick={saveEdit}
                    disabled={savingEdit}
                    className="flex items-center gap-2 rounded-xl bg-sky-300 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
                  >
                    <Check size={14} />
                    {savingEdit ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            post.content && (
              <p className="whitespace-pre-wrap px-4 pb-4 text-sm leading-7 text-white/85">
                {post.content}
              </p>
            )
          )}

          {post.mediaUrls.map((url, index) => (
            <img
              key={`${post.id}-${index}`}
              src={url}
              alt="Media postingan"
              loading="lazy"
              className="max-h-[600px] w-full bg-black/20 object-contain"
            />
          ))}

          <div className="flex flex-wrap items-center gap-6 border-t border-white/[0.08] px-4 py-4">
            <button
              onClick={togglePostLike}
              className={`flex items-center gap-2 text-sm ${
                post.isLiked ? 'text-pink-300' : 'text-white/60'
              }`}
            >
              <Heart size={19} fill={post.isLiked ? 'currentColor' : 'none'} />
              {post._count.likes}
            </button>

            <span className="flex items-center gap-2 text-sm text-white/60">
              <MessageCircle size={19} />
              {post._count.comments}
            </span>

            <ShareButton
              postId={post.id}
              postContent={post.content}
            />

            <button
              onClick={toggleBookmark}
              aria-label="Simpan postingan"
              className={`ml-auto ${post.isBookmarked ? 'text-sky-300' : 'text-white/60'}`}
            >
              <Bookmark size={19} fill={post.isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </article>

        <section className="mt-6">
          <h2 className="text-base font-semibold">
            Komentar ({post._count.comments})
          </h2>

          <div className="mt-4 rounded-2xl border border-white/10 bg-[#192638] p-3">
            {replyTo && (
              <div className="mb-2 flex items-center justify-between text-xs text-sky-200">
                Membalas @{replyTo.user.username}
                <button onClick={() => setReplyTo(null)}>Batal</button>
              </div>
            )}

            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={replyTo ? 'Tulis balasan...' : 'Tulis komentar...'}
              maxLength={2000}
              rows={3}
              className="w-full resize-none bg-transparent p-2 text-sm outline-none placeholder:text-white/30"
            />

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-3">
              <span className="text-[10px] text-white/35">
                {content.length}/2000
              </span>

              <button
                onClick={submitComment}
                disabled={!content.trim() || sending}
                className="flex items-center gap-2 rounded-xl bg-sky-300 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
              >
                <Send size={14} />
                {sending ? 'Mengirim...' : 'Kirim'}
              </button>
            </div>
          </div>

          {comments.length === 0 ? (
            <p className="py-10 text-center text-sm text-white/40">
              Belum ada komentar. Mulai percakapan pertama.
            </p>
          ) : (
            <div className="mt-4">
              {comments.map((comment) => renderComment(comment))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
    
