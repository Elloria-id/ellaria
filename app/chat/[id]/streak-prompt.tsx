
'use client'

import { useCallback, useEffect, useState } from 'react'
import { Flame } from 'lucide-react'

type StreakPromptData = {
  type: 'BUILD_STREAK' | 'KEEP_STREAK'
  message: string
}

type Props = {
  conversationId: string
  refreshKey?: number
}

export default function StreakPrompt({
  conversationId,
  refreshKey = 0,
}: Props) {
  const [prompt, setPrompt] = useState<StreakPromptData | null>(null)
  const [isActive, setIsActive] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadPrompt = useCallback(async () => {
    if (!conversationId) return

    try {
      const response = await fetch(
        `/api/messages/conversations/${encodeURIComponent(conversationId)}/streak`,
        { cache: 'no-store' }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Streak gagal dimuat')
      }

      setPrompt(result.data?.prompt ?? null)
      setIsActive(Boolean(result.data?.isActive))
    } catch (error) {
      console.error('STREAK_PROMPT_ERROR:', error)
    } finally {
      setLoading(false)
    }
  }, [conversationId])

  useEffect(() => {
    void loadPrompt()
  }, [loadPrompt, refreshKey])

  if (loading || isActive || !prompt) return null

  return (
    <div
      role="status"
      className="mx-auto mb-4 flex max-w-md items-center gap-2 rounded-lg border border-orange-200/10 bg-orange-200/[0.045] px-3 py-2.5 text-[11px] leading-relaxed text-orange-100/75"
    >
      <Flame
        size={14}
        className="shrink-0 text-orange-300"
      />
      <span>{prompt.message}</span>
    </div>
  )
}
    
