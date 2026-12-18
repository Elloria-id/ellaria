
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import {
  Heart,
  Laugh,
  Zap,
  Eye,
  Frown,
  HandHeart,
  Loader2,
} from 'lucide-react'

type ReactionType =
  | 'LIKE'
  | 'LOVE'
  | 'LAUGH'
  | 'WOW'
  | 'SAD'
  | 'SUPPORT'

type ReactionCount = {
  reaction: ReactionType
  count: number
}

type Props = {
  commentId: string
}

const REACTIONS: {
  id: ReactionType
  label: string
  Icon: typeof Heart
}[] = [
  { id: 'LIKE', label: 'Suka', Icon: Heart },
  { id: 'LOVE', label: 'Love', Icon: HandHeart },
  { id: 'LAUGH', label: 'Lucu', Icon: Laugh },
  { id: 'WOW', label: 'Wow', Icon: Zap },
  { id: 'SAD', label: 'Sedih', Icon: Frown },
  { id: 'SUPPORT', label: 'Dukung', Icon: Eye },
]

export default function SeriesReviewReactions({
  commentId,
}: Props) {
  const { data: session } = useSession()

  const [counts, setCounts] = useState<ReactionCount[]>([])
  const [myReaction, setMyReaction] =
    useState<ReactionType | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const loadReactions = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/comments/${encodeURIComponent(commentId)}/reactions`,
        { cache: 'no-store' }
      )

      const result = await response.json()

      if (!response.ok || !result.success) return

      setCounts(result.counts || [])
      setMyReaction(result.myReaction || null)
    } catch (error) {
      console.error('LOAD REVIEW REACTIONS ERROR:', error)
    } finally {
      setLoading(false)
    }
  }, [commentId])

  useEffect(() => {
    loadReactions()
  }, [loadReactions])

  async function toggleReaction(reaction: ReactionType) {
    if (!session?.user?.id || submitting) return

    setSubmitting(true)

    try {
      const response = await fetch(
        `/api/comments/${encodeURIComponent(commentId)}/reactions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ reaction }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        return
      }

      setCounts(result.counts || [])
      setMyReaction(result.myReaction || null)
    } catch (error) {
      console.error('TOGGLE REVIEW REACTION ERROR:', error)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mt-3 flex items-center gap-2 text-[10px] text-[#7890a7]">
        <Loader2 size={12} className="animate-spin" />
        Memuat reaksi...
      </div>
    )
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5">
      {REACTIONS.map(({ id, label, Icon }) => {
        const active = myReaction === id
        const count =
          counts.find(item => item.reaction === id)?.count || 0

        return (
          <button
            key={id}
            type="button"
            onClick={() => toggleReaction(id)}
            disabled={!session?.user?.id || submitting}
            title={
              session?.user?.id
                ? label
                : 'Login untuk memberikan reaksi'
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] transition disabled:cursor-not-allowed disabled:opacity-60 ${
              active
                ? 'border-[#9fc9e8]/40 bg-[#8db9d8]/20 text-[#d8edff]'
                : 'border-[#91b9d8]/10 bg-[#101f30]/50 text-[#91a9bf] hover:border-[#91b9d8]/30 hover:text-[#dceafa]'
            }`}
          >
            <Icon
              size={12}
              className={active ? 'text-[#c4e2fa]' : ''}
            />
            <span>{label}</span>
            {count > 0 && (
              <span className="font-semibold tabular-nums">
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
    
