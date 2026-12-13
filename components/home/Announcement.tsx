
'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

type AnnouncementItem = {
  id: string
  content: string
  isActive: boolean
}

const ROTATION_INTERVAL = 6500
const TRANSITION_DURATION = 180

export default function Announcement() {
  const [items, setItems] = useState<AnnouncementItem[]>([])
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [visible, setVisible] = useState(true)

  // Browser timer menggunakan number, bukan NodeJS.Timeout.
  const transitionTimer = useRef<number | null>(null)

  function clearTransition() {
    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current)
      transitionTimer.current = null
    }
  }

  function changeAnnouncement(direction: number) {
    if (items.length <= 1) return

    clearTransition()
    setVisible(false)

    transitionTimer.current = window.setTimeout(() => {
      setActive((current) => (
        (current + direction + items.length) % items.length
      ))
      setVisible(true)
      transitionTimer.current = null
    }, TRANSITION_DURATION)
  }

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch('/api/announcements', {
          cache: 'no-store',
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Gagal memuat pengumuman')
        }

        const result = await response.json()

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error('Format pengumuman tidak valid')
        }

        const valid = result.data.filter(
          (item: unknown): item is AnnouncementItem =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as AnnouncementItem).id === 'string' &&
            typeof (item as AnnouncementItem).content === 'string' &&
            (item as AnnouncementItem).isActive === true
        )

        if (!controller.signal.aborted) {
          setItems(valid)
          setActive(0)
          setVisible(true)
          setError(false)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error('Announcement error:', err)
          setItems([])
          setError(true)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (paused || items.length <= 1) {
      return
    }

    const timer = window.setInterval(() => {
      clearTransition()
      setVisible(false)

      transitionTimer.current = window.setTimeout(() => {
        setActive((current) => (current + 1) % items.length)
        setVisible(true)
        transitionTimer.current = null
      }, TRANSITION_DURATION)
    }, ROTATION_INTERVAL)

    return () => {
      window.clearInterval(timer)
      clearTransition()
    }
  }, [paused, items.length])

  useEffect(() => {
    return () => {
      clearTransition()
    }
  }, [])

  const current = items[active]

  return (
    <div className="border-y border-violet-300/10 bg-[#211a30]/90">
      <div className="mx-auto flex min-h-12 max-w-7xl items-center gap-2 px-3 sm:px-4">
        <span className="shrink-0 rounded-md border border-violet-300/20 bg-violet-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-violet-200">
          Info
        </span>

        <Link
          href="/announcements"
          className="min-w-0 flex-1 overflow-hidden"
          aria-live="polite"
        >
          <span
            className={`block truncate text-[11px] font-medium text-white/75 transition-opacity duration-300 sm:text-xs ${
              visible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {loading
              ? 'Memuat pengumuman...'
              : error
                ? 'Pengumuman gagal dimuat.'
                : current?.content || 'Belum ada pengumuman aktif.'}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => changeAnnouncement(-1)}
            disabled={items.length <= 1}
            aria-label="Pengumuman sebelumnya"
            className="rounded-md p-1.5 text-white/60 transition hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronLeft size={15} />
          </button>

          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            disabled={items.length <= 1}
            aria-label={paused ? 'Lanjutkan' : 'Jeda'}
            aria-pressed={paused}
            className="rounded-md p-1.5 text-white/60 transition hover:bg-white/10 disabled:opacity-30"
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>

          <button
            type="button"
            onClick={() => changeAnnouncement(1)}
            disabled={items.length <= 1}
            aria-label="Pengumuman berikutnya"
            className="rounded-md p-1.5 text-white/60 transition hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
