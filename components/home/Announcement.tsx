'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

interface AnnouncementItem {
  id: string
  content: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface AnnouncementsApiResponse {
  success?: boolean
  data?: unknown
}

const ROTATION_INTERVAL_MS = 5000

function isAnnouncementItem(value: unknown): value is AnnouncementItem {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.content === 'string' &&
    typeof record.isActive === 'boolean' &&
    typeof record.createdAt === 'string' &&
    typeof record.updatedAt === 'string'
  )
}

export default function Announcement() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadAnnouncements() {
      setIsLoading(true)
      setHasError(false)

      try {
        const response = await fetch('/api/announcements', {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`)
        }

        const payload = (await response.json()) as AnnouncementsApiResponse
        if (
          typeof payload !== 'object' ||
          payload === null ||
          payload.success !== true ||
          !Array.isArray(payload.data)
        ) {
          throw new Error('Invalid announcements API response')
        }

        const validItems = payload.data.filter(isAnnouncementItem)

        if (controller.signal.aborted) {
          return
        }

        setAnnouncements(validItems)
        setActiveIndex((current) => {
          if (validItems.length === 0) {
            return 0
          }
          return current >= validItems.length ? 0 : current
        })
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }
        console.error('Failed to fetch announcements:', error)
        setAnnouncements([])
        setActiveIndex(0)
        setHasError(true)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadAnnouncements()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (isPaused || announcements.length <= 1) {
      return
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % announcements.length)
    }, ROTATION_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [isPaused, announcements.length])

  const previous = () => {
    if (announcements.length <= 1) return
    setActiveIndex((current) =>
      (current - 1 + announcements.length) % announcements.length
    )
  }

  const next = () => {
    if (announcements.length <= 1) return
    setActiveIndex((current) =>
      (current + 1) % announcements.length
    )
  }

  const safeIndex =
    announcements.length > 0 ? activeIndex % announcements.length : 0
  const current = announcements[safeIndex] ?? null
  const canNavigate = announcements.length > 1

  let badgeLabel = 'Info'
  let displayText = 'Belum ada pengumuman aktif.'

  if (isLoading) {
    badgeLabel = 'Info'
    displayText = 'Memuat pengumuman...'
  } else if (hasError) {
    badgeLabel = 'Info'
    displayText = 'Gagal memuat pengumuman.'
  } else if (current) {
    badgeLabel = 'Info'
    displayText = current.content
  }

  return (
    <div className="border-y border-violet-300/10 bg-[#211a30]/80">
      <div className="mx-auto flex min-h-12 max-w-7xl items-center gap-2 px-3 sm:px-4">
        <span className="shrink-0 rounded-md border border-violet-300/20 bg-violet-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-violet-200">
          {badgeLabel}
        </span>

        <Link
          href="/announcements"
          className="min-w-0 flex-1 overflow-hidden"
          aria-live="polite"
        >
          <span
            key={current ? current.id : displayText}
            className="block truncate text-[11px] font-medium text-white/75 transition-opacity duration-200 sm:text-xs"
          >
            {displayText}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={previous}
            disabled={!canNavigate}
            aria-label="Pengumuman sebelumnya"
            className="rounded-md p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-35"
          >
            <ChevronLeft size={15} />
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((value) => !value)}
            disabled={!canNavigate}
            aria-label={isPaused ? 'Lanjutkan pengumuman' : 'Jeda pengumuman'}
            aria-pressed={isPaused}
            className="rounded-md p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-35"
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
          </button>

          <button
            type="button"
            onClick={next}
            disabled={!canNavigate}
            aria-label="Pengumuman berikutnya"
            className="rounded-md p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-35"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
