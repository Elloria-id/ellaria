
'use client'

import { useState } from 'react'
import { Share2, Copy, Check } from 'lucide-react'

type ShareButtonProps = {
  postId: string
  postContent?: string | null
}

export default function ShareButton({
  postId,
  postContent,
}: ShareButtonProps) {
  const [sharing, setSharing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')

  function getShareUrl() {
    return `${window.location.origin}/discover/posts/${encodeURIComponent(postId)}`
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(getShareUrl())
      setCopied(true)
      setMessage('Tautan berhasil disalin.')

      window.setTimeout(() => {
        setCopied(false)
        setMessage('')
      }, 2500)
    } catch {
      setMessage('Tidak dapat menyalin tautan. Coba gunakan menu berbagi.')
    }
  }

  async function sharePost() {
    if (sharing) return

    setSharing(true)
    setMessage('')

    const url = getShareUrl()
    const title = 'Postingan di Ellaria'
    const description = postContent?.trim()
      ? postContent.trim().slice(0, 180)
      : 'Lihat postingan ini di Ellaria.'

    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: description,
          url,
        })
      } else {
        await copyLink()
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        setMessage('Gagal membuka menu berbagi.')
      }
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={sharePost}
        disabled={sharing}
        className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-sky-300 disabled:opacity-40"
      >
        <Share2 size={18} />
        {sharing ? 'Membuka...' : 'Bagikan'}
      </button>

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 text-xs text-white/40 transition hover:text-sky-300"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? 'Tersalin' : 'Salin tautan'}
      </button>

      {message && (
        <span role="status" className="w-full text-xs text-sky-200">
          {message}
        </span>
      )}
    </div>
  )
}
    
