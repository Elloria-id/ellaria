
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Send } from 'lucide-react'

type Props = {
  storyId: string
}

export default function StoryReply({ storyId }: Props) {
  const router = useRouter()
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function submitReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = content.trim()

    if (!trimmed || sending) return

    setSending(true)
    setError('')

    try {
      const response = await fetch(
        `/api/stories/${encodeURIComponent(storyId)}/reply`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: trimmed }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success || !result.conversationId) {
        throw new Error(result.message || 'Balasan gagal dikirim.')
      }

      router.push(
        `/chat/${encodeURIComponent(result.conversationId)}`
      )
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Balasan gagal dikirim.'
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="border-t border-white/10 bg-gradient-to-b from-[#20364B] to-[#172535] px-3 py-3">
      <form onSubmit={submitReply} className="flex items-center gap-2">
        <input
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={1000}
          placeholder="Balas Story lewat pesan..."
          disabled={sending}
          className="h-10 min-w-0 flex-1 rounded-xl border border-[#A8C9EE]/15 bg-white/[0.06] px-3 text-xs text-white outline-none placeholder:text-white/35 focus:border-[#A8C9EE]/45 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={!content.trim() || sending}
          aria-label="Kirim balasan Story"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A8C9EE] text-[#192838] transition hover:bg-[#C3DCF7] disabled:opacity-40"
        >
          {sending ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Send size={17} />
          )}
        </button>
      </form>

      {error && (
        <p className="mt-2 text-[11px] text-red-200">{error}</p>
      )}

      <p className="mt-2 text-[10px] text-white/35">
        Balasan akan dikirim sebagai pesan pribadi.
      </p>
    </div>
  )
}
    
