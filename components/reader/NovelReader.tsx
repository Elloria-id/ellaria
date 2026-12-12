
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type NovelReaderProps = {
  seriesId: string
  chapterId: string
  title?: string
  content?: string
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value)))
}

export default function NovelReader({
  seriesId,
  chapterId,
  title = 'Novel',
  content = '',
}: NovelReaderProps) {
  const [fontSize, setFontSize] = useState(18)
  const [lineHeight, setLineHeight] = useState(1.8)
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans'>('serif')

  const articleRef = useRef<HTMLElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef = useRef<number | null>(null)
  const maxProgressRef = useRef(0)
  const lastSavedRef = useRef<number | null>(null)
  const inFlightRef = useRef(false)
  const queuedRef = useRef<number | null>(null)
  const exitingRef = useRef(false)

  const saveProgress = useCallback(
    (value: number, keepalive = false) => {
      if (!seriesId || !chapterId) return

      const progress = Math.max(
        maxProgressRef.current,
        clampProgress(value)
      )

      maxProgressRef.current = progress

      if (lastSavedRef.current !== null && progress <= lastSavedRef.current) {
        return
      }

      if (inFlightRef.current) {
        queuedRef.current = Math.max(
          queuedRef.current ?? 0,
          progress
        )
        return
      }

      inFlightRef.current = true

      fetch('/api/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          seriesId,
          chapterId,
          progress,
        }),
        keepalive: keepalive || undefined,
      })
        .then((response) => {
          if (response.ok) {
            lastSavedRef.current = Math.max(
              lastSavedRef.current ?? 0,
              progress
            )
          }
        })
        .catch(() => {
          // Riwayat tidak boleh mengganggu pengalaman membaca.
        })
        .finally(() => {
          inFlightRef.current = false

          const next = queuedRef.current
          queuedRef.current = null

          if (next !== null && next > (lastSavedRef.current ?? -1)) {
            saveProgress(next, exitingRef.current)
          }
        })
    },
    [seriesId, chapterId]
  )

  const computeProgress = useCallback((): number => {
    const article = articleRef.current

    if (!article || typeof window === 'undefined') {
      return maxProgressRef.current
    }

    const rect = article.getBoundingClientRect()
    const contentTop = rect.top + window.scrollY
    const contentHeight = article.scrollHeight || article.offsetHeight
    const viewportHeight = window.innerHeight

    if (contentHeight <= 0 || viewportHeight <= 0) {
      return maxProgressRef.current
    }

    const scrollableDistance = contentHeight - viewportHeight

    if (scrollableDistance <= 0) {
      return Math.max(
        maxProgressRef.current,
        clampProgress(
          (Math.min(rect.bottom, viewportHeight) -
            Math.max(rect.top, 0)) /
            contentHeight *
            100
        )
      )
    }

    const offset = window.scrollY - contentTop
    const progress = clampProgress(
      (Math.max(0, Math.min(offset, scrollableDistance)) /
        scrollableDistance) *
        100
    )

    return Math.max(maxProgressRef.current, progress)
  }, [])

  const scheduleSave = useCallback(
    (delay = 600) => {
      if (exitingRef.current) return

      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null

        if (exitingRef.current) return

        const progress = computeProgress()
        maxProgressRef.current = Math.max(
          maxProgressRef.current,
          progress
        )

        if (progress > 0) {
          saveProgress(progress)
        }
      }, delay)
    },
    [computeProgress, saveProgress]
  )

  useEffect(() => {
    maxProgressRef.current = 0
    lastSavedRef.current = null
    queuedRef.current = null
    exitingRef.current = false

    const initialProgress = computeProgress()

    if (initialProgress > 0) {
      maxProgressRef.current = initialProgress
      scheduleSave(300)
    }

    const handleScroll = () => {
      if (exitingRef.current || rafRef.current !== null) return

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null
        scheduleSave()
      })
    }

    const handleExit = () => {
      exitingRef.current = true

      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }

      const progress = computeProgress()
      maxProgressRef.current = Math.max(
        maxProgressRef.current,
        progress
      )

      if (maxProgressRef.current > (lastSavedRef.current ?? -1)) {
        saveProgress(maxProgressRef.current, true)
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        handleExit()
      } else {
        exitingRef.current = false
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    window.addEventListener('pagehide', handleExit)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
      window.removeEventListener('pagehide', handleExit)
      document.removeEventListener('visibilitychange', handleVisibility)

      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [seriesId, chapterId, computeProgress, scheduleSave, saveProgress])

  return (
    <main className="min-h-screen bg-[#05070a] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#05070a]/95 px-4 py-4 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-lg font-semibold">{title}</h1>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setFontSize(value => Math.max(14, value - 1))
              }
              className="rounded-lg bg-white/10 px-3 py-2 text-xs"
            >
              A-
            </button>

            <button
              type="button"
              onClick={() =>
                setFontSize(value => Math.min(28, value + 1))
              }
              className="rounded-lg bg-white/10 px-3 py-2 text-xs"
            >
              A+
            </button>

            <button
              type="button"
              onClick={() => setFontFamily('serif')}
              className={`rounded-lg px-3 py-2 text-xs ${
                fontFamily === 'serif'
                  ? 'bg-[#A78BFA] text-black'
                  : 'bg-white/10'
              }`}
            >
              Serif
            </button>

            <button
              type="button"
              onClick={() => setFontFamily('sans')}
              className={`rounded-lg px-3 py-2 text-xs ${
                fontFamily === 'sans'
                  ? 'bg-[#A78BFA] text-black'
                  : 'bg-white/10'
              }`}
            >
              Sans
            </button>
          </div>
        </div>
      </header>

      <article
        ref={articleRef}
        className={`mx-auto max-w-3xl px-5 py-10 ${
          fontFamily === 'serif' ? 'font-serif' : 'font-sans'
        }`}
        style={{
          fontSize: `${fontSize}px`,
          lineHeight,
        }}
      >
        {content ? (
          content.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-6">
              {paragraph}
            </p>
          ))
        ) : (
          <p className="text-gray-500">
            Belum ada isi novel.
          </p>
        )}
      </article>

      <div className="mx-auto max-w-3xl px-5 pb-10">
        <label className="mb-2 block text-xs text-gray-500">
          Jarak baris
        </label>

        <input
          type="range"
          min="1.4"
          max="2.4"
          step="0.1"
          value={lineHeight}
          onChange={event =>
            setLineHeight(Number(event.target.value))
          }
          className="accent-[#A78BFA]"
        />
      </div>
    </main>
  )
}
