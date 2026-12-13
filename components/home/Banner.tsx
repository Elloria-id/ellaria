
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

type BannerItem = {
  id: string
  title: string
  image: string
  link?: string | null
}

const defaultBanners: BannerItem[] = [
  {
    id: 'default-1',
    title: 'Temukan Cerita Favoritmu di Ellaria',
    image: '',
    link: '/new-update',
  },
]

export default function Banner({
  items = defaultBanners,
}: {
  items?: BannerItem[]
}) {
  const [active, setActive] = useState(0)
  const currentItems = items.length > 0 ? items : defaultBanners
  const banner = currentItems[active] || currentItems[0]

  useEffect(() => {
    if (currentItems.length <= 1) return

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % currentItems.length)
    }, 6000)

    return () => window.clearInterval(timer)
  }, [currentItems.length])

  const previous = () => {
    setActive((current) =>
      (current - 1 + currentItems.length) % currentItems.length
    )
  }

  const next = () => {
    setActive((current) => (current + 1) % currentItems.length)
  }

  return (
    <section className="px-3 py-4 sm:px-4 sm:py-5">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-violet-300/15 bg-[#292039] shadow-xl">
        {banner.image ? (
          <img
            key={banner.id}
            src={banner.image}
            alt={banner.title || 'Ellaria Featured'}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#382653] via-[#211a30] to-[#171321]">
            <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-[#171321]/95 via-[#171321]/75 to-[#171321]/20" />

        <div className="relative flex min-h-[230px] items-center px-5 py-8 sm:min-h-[280px] sm:px-10 md:min-h-[320px]">
          <div className="max-w-xl">
            <span className="rounded-full border border-violet-300/25 bg-violet-400/10 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-violet-200">
              Ellaria Featured
            </span>

            <h1 className="mt-4 font-[var(--font-dm-serif)] text-2xl leading-tight text-white sm:text-4xl md:text-5xl">
              {banner.title || 'Jelajahi Dunia Cerita'}
            </h1>

            <p className="mt-3 max-w-md text-xs leading-relaxed text-white/70 sm:text-sm">
              Temukan manga, manhwa, manhua, dan cerita pilihan.
              Ikuti seri favoritmu dan temukan bacaan berikutnya.
            </p>

            <Link
              href={banner.link || '/new-update'}
              className="mt-5 inline-flex rounded-lg bg-violet-400 px-4 py-2.5 text-xs font-semibold text-[#171321] transition hover:bg-violet-300"
            >
              Jelajahi Sekarang
            </Link>
          </div>
        </div>

        {currentItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={previous}
              aria-label="Banner sebelumnya"
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white backdrop-blur-md transition hover:bg-black/60 sm:left-4 sm:h-9 sm:w-9"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={next}
              aria-label="Banner berikutnya"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white backdrop-blur-md transition hover:bg-black/60 sm:right-4 sm:h-9 sm:w-9"
            >
              <ChevronRight size={18} />
            </button>

            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
              {currentItems.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Pilih banner ${index + 1}`}
                  aria-current={index === active}
                  className={`h-1.5 rounded-full transition-all ${
                    index === active
                      ? 'w-7 bg-violet-300'
                      : 'w-1.5 bg-white/40'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
