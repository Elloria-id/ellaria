
'use client'

import { useEffect, useState } from 'react'
import { Loader2, Play } from 'lucide-react'

type MediaItem = {
  id: string
  type: string
  url?: string
}

type Props = {
  conversationId: string
  media: MediaItem[]
}

export default function MessageMedia({
  conversationId,
  media,
}: Props) {
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [failed, setFailed] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function loadMedia() {
      setLoading(true)
      setUrls({})
      setFailed({})

      const entries = await Promise.all(
        media.map(async (item) => {
          try {
            const response = await fetch(
              `/api/messages/conversations/${encodeURIComponent(conversationId)}/media/${encodeURIComponent(item.id)}`,
              {
                cache: 'no-store',
                signal: controller.signal,
              }
            )

            const result = await response.json()

            if (!response.ok || !result.success || !result.data?.url) {
              throw new Error('Media tidak tersedia')
            }

            return [item.id, result.data.url] as const
          } catch {
            if (!controller.signal.aborted) {
              setFailed((current) => ({
                ...current,
                [item.id]: true,
              }))
            }

            return null
          }
        })
      )

      if (controller.signal.aborted) return

      const nextUrls: Record<string, string> = {}

      for (const entry of entries) {
        if (entry) nextUrls[entry[0]] = entry[1]
      }

      setUrls(nextUrls)
      setLoading(false)
    }

    if (media.length > 0) {
      void loadMedia()
    } else {
      setLoading(false)
    }

    return () => controller.abort()
  }, [conversationId, media])

  if (!media.length) return null

  return (
    <div className="mt-2 grid gap-2">
      {media.map((item) => {
        const url = urls[item.id]
        const isVideo = item.type === 'VIDEO'

        if (failed[item.id]) {
          return (
            <div
              key={item.id}
              className="flex min-h-20 items-center justify-center rounded-xl bg-black/10 px-4 text-xs opacity-60"
            >
              Media tidak dapat dimuat
            </div>
          )
        }

        if (!url) {
          return (
            <div
              key={item.id}
              className="flex min-h-24 items-center justify-center rounded-xl bg-black/10"
            >
              <Loader2 size={18} className="animate-spin opacity-60" />
            </div>
          )
        }

        if (isVideo) {
          return (
            <video
              key={item.id}
              src={url}
              controls
              playsInline
              preload="metadata"
              className="max-h-80 w-full rounded-xl bg-black object-contain"
            />
          )
        }

        return (
          <a
            key={item.id}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="block overflow-hidden rounded-xl"
          >
            <img
              src={url}
              alt="Media pesan"
              loading="lazy"
              className="max-h-80 w-full object-contain"
            />
          </a>
        )
      })}
    </div>
  )
}
    
