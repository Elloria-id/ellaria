
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

const announcements = [
  {
    label: 'Info',
    text: 'Selamat datang di Ellaria. Temukan manga, manhwa, manhua, dan cerita favoritmu.',
  },
  {
    label: 'Community',
    text: 'Bergabung dan temukan teman baru di Ellaria Community.',
  },
  {
    label: 'Update',
    text: 'Ikuti seri favoritmu agar tidak ketinggalan chapter terbaru.',
  },
]

export default function Announcement() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (isPaused) return

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % announcements.length)
    }, 5000)

    return () => window.clearInterval(timer)
  }, [isPaused])

  const previous = () => {
    setActiveIndex((current) =>
      (current - 1 + announcements.length) % announcements.length
    )
  }

  const next = () => {
    setActiveIndex((current) =>
      (current + 1) % announcements.length
    )
  }

  const current = announcements[activeIndex]

  return (
    <div className="border-y border-violet-300/10 bg-[#211a30]/80">
      <div className="mx-auto flex min-h-12 max-w-7xl items-center gap-2 px-3 sm:px-4">
        <span className="shrink-0 rounded-md border border-violet-300/20 bg-violet-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-violet-200">
          {current.label}
        </span>

        <Link
          href="/announcements"
          className="min-w-0 flex-1 overflow-hidden"
          aria-live="polite"
        >
          <span
            key={activeIndex}
            className="block animate-ticker truncate text-[11px] font-medium text-white/75 sm:text-xs"
          >
            {current.text}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={previous}
            aria-label="Pengumuman sebelumnya"
            className="rounded-md p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft size={15} />
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((value) => !value)}
            aria-label={isPaused ? 'Lanjutkan pengumuman' : 'Jeda pengumuman'}
            className="rounded-md p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white"
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
          </button>

          <button
            type="button"
            onClick={next}
            aria-label="Pengumuman berikutnya"
            className="rounded-md p-1.5 text-white/55 transition hover:bg-white/10 hover:text-white"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
