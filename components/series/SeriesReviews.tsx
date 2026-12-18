
'use client'

import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Heart, Loader2, MessageCircle, Send } from 'lucide-react'

type ReviewUser = {
  id: string
  username: string
  displayName?: string | null
  avatar?: string | null
  role?: string
  level?: number
}

type Review = {
  id: string
  content: string
  createdAt: string
  isSpoiler?: boolean
  user: ReviewUser
  likes: { userId: string }[]
  replies: {
    id: string
    content: string
    createdAt: string
    user: ReviewUser
  }[]
}

type Props = {
  seriesId: string
}

function nameOf(user: ReviewUser) {
  return user.displayName?.trim() || user.username
}

function dateOf(value: string) {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default function SeriesReviews({ seriesId }: Props) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [liking, setLiking] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const loadReviews = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/comments?seriesId=${encodeURIComponent(seriesId)}`,
        { cache: 'no-store' }
      )
      const result = await response.json()

      if (!response.ok || !result.success) {
        setMessage(result.message || 'Ulasan gagal dimuat.')
        return
      }

      setReviews(result.comments || [])
    } catch {
      setMessage('Tidak dapat memuat ulasan. Periksa koneksi internet.')
    } finally {
      setLoading(false)
    }
  }, [seriesId])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = content.trim()

    if (!trimmed || sending) return

    setSending(true)
    setMessage('')

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seriesId,
          content: trimmed,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setMessage(result.message || 'Ulasan gagal dikirim.')
        return
      }

      setContent('')
      await loadReviews()
      setMessage('Ulasan berhasil dikirim.')
    } catch {
      setMessage('Gagal mengirim ulasan. Coba lagi.')
    } finally {
      setSending(false)
    }
  }

  async function toggleLike(reviewId: string) {
    if (liking) return

    setLiking(reviewId)
    setMessage('')

    try {
      const response = await fetch('/api/comments/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId: reviewId }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setMessage(result.message || 'Like gagal diproses.')
        return
      }

      await loadReviews()
    } catch {
      setMessage('Like gagal diproses. Coba lagi.')
    } finally {
      setLiking(null)
    }
  }

  return (
    <section className="mt-7 rounded-2xl border border-[#91b9d8]/15 bg-[#192a3d]/70 p-4 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#edf5ff]">
            Ulasan Pembaca
          </h2>
          <p className="mt-1 text-[11px] text-[#91a9bf]">
            Bagikan pendapatmu tentang series ini.
          </p>
        </div>
        <div className="rounded-xl border border-[#91b9d8]/15 bg-[#20364b]/70 px-3 py-2 text-center">
          <p className="text-lg font-bold text-[#e5f2ff]">
            {reviews.length}
          </p>
          <p className="text-[9px] text-[#91a9bf]">Ulasan</p>
        </div>
      </div>

      <form onSubmit={submitReview} className="mb-5">
        <textarea
          value={content}
          onChange={event => setContent(event.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="Tulis ulasanmu tentang cerita ini..."
          className="w-full resize-y rounded-xl border border-[#91b9d8]/15 bg-[#101f30]/80 px-4 py-3 text-sm text-[#edf5ff] outline-none transition placeholder:text-[#7890a7] focus:border-[#8db9d8]/50 focus:ring-2 focus:ring-[#8db9d8]/10"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-[10px] text-[#7890a7]">
            {content.length}/2000
          </span>
          <button
            type="submit"
            disabled={!content.trim() || sending}
            className="inline-flex items-center gap-2 rounded-xl border border-[#c4e2fa]/20 bg-[#8db9d8] px-4 py-2.5 text-xs font-bold text-[#102033] transition hover:bg-[#b1d5ee] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {sending
              ? <Loader2 size={14} className="animate-spin" />
              : <Send size={14} />}
            Kirim Ulasan
          </button>
        </div>
      </form>

      {message && (
        <p role="status" className="mb-4 rounded-xl border border-[#91b9d8]/15 bg-[#20364b]/60 px-3 py-2 text-xs text-[#c4d8e9]">
          {message}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-xs text-[#91a9bf]">
          <Loader2 size={15} className="animate-spin" />
          Memuat ulasan...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#91b9d8]/20 bg-[#101f30]/40 px-4 py-9 text-center">
          <MessageCircle className="mx-auto h-7 w-7 text-[#7890a7]" />
          <p className="mt-3 text-sm font-semibold text-[#dceafa]">
            Belum ada ulasan
          </p>
          <p className="mt-1 text-xs text-[#91a9bf]">
            Jadilah pembaca pertama yang memberikan ulasan.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map(review => (
            <article
              key={review.id}
              className="rounded-xl border border-[#91b9d8]/10 bg-[#20364b]/55 p-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#91b9d8]/20 bg-[#29445c] text-xs font-bold text-[#dceafa]">
                  {review.user.avatar ? (
                    <img
                      src={review.user.avatar}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    nameOf(review.user).slice(0, 1).toUpperCase()
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-xs font-semibold text-[#edf5ff]">
                      {nameOf(review.user)}
                    </span>
                    <span className="text-[10px] text-[#7890a7]">
                      @{review.user.username}
                    </span>
                    {review.user.role && review.user.role !== 'USER' && (
                      <span className="rounded-full border border-[#8db9d8]/20 bg-[#8db9d8]/10 px-2 py-0.5 text-[9px] text-[#b9dcf5]">
                        {review.user.role}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-[10px] text-[#7890a7]">
                    {dateOf(review.createdAt)}
                  </p>

                  <p className="mt-3 whitespace-pre-wrap break-words text-xs leading-6 text-[#c4d3e1]">
                    {review.content}
                  </p>

                  <button
                    type="button"
                    disabled={liking === review.id}
                    onClick={() => toggleLike(review.id)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#91a9bf] transition hover:text-[#e5b9c4] disabled:opacity-50"
                  >
                    {liking === review.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Heart size={14} />
                    )}
                    {review.likes?.length || 0}
                  </button>

                  {review.replies?.length > 0 && (
                    <div className="mt-3 space-y-2 border-l border-[#91b9d8]/20 pl-3">
                      {review.replies.map(reply => (
                        <div key={reply.id}>
                          <p className="text-[11px] font-semibold text-[#dceafa]">
                            {nameOf(reply.user)}
                          </p>
                          <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-[#a9bfd4]">
                            {reply.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
    
