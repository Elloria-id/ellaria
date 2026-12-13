'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type BannerItem = {
  id: string
  title: string
  image: string
  link?: string | null
  order?: number
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

interface BannersApiResponse {
  success?: boolean
  data?: unknown
}

const ROTATION_INTERVAL_MS = 6000
const FALLBACK_LINK = '/new-update'
const FALLBACK_TITLE = 'Jelajahi Dunia Cerita'

function isValidBannerItem(value: unknown): value is BannerItem {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    typeof record.image === 'string' &&
    record.isActive === true &&
    (record.link === undefined ||
      record.link === null ||
      typeof record.link === 'string')
  )
}

export default function Banner() {
  const [banners, setBanners] = useState<BannerItem[]>([])
  const [active, setActive] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadBanners() {
      setIsLoading(true)
      setHasError(false)

      try {
        const response = await fetch('/api/banners', {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`)
        }

        const payload = (await response.json()) as BannersApiResponse
        if (
          typeof payload !== 'object' ||
          payload === null ||
          payload.success !== true ||
          !Array.isArray(payload.data)
        ) {
          throw new Error('Invalid banners API response')
        }

        const validBanners = payload.data.filter(isValidBannerItem)

        if (controller.signal.aborted) {
          return
        }

        setBanners(validBanners)
        setActive((current) => {
          if (validBanners.length === 0) {
            return 0
          }
          return current >= validBanners.length ? 0 : current
        })
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }
        console.error('Failed to fetch banners:', error)
        setBanners([])
        setActive(0)
        setHasError(true)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void loadBanners()

    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (banners.length <= 1) return

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % banners.length)
    }, ROTATION_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [banners.length])

  const safeIndex = banners.length > 0 ? active % banners.length : 0
  const banner = banners[safeIndex] ?? null
  const canNavigate = banners.length > 1

  const previous = () => {
    if (!canNavigate) return
    setActive((current) => (current - 1 + banners.length) % banners.length)
  }

  const next = () => {
    if (!canNavigate) return
    setActive((current) => (current + 1) % banners.length)
  }

  const trimmedTitle = banner?.title.trim() || ''
  const trimmedLink = banner?.link?.trim() || ''

  let headingText = FALLBACK_TITLE
  let descriptionText =
    'Temukan manga, manhwa, manhua, dan cerita pilihan. Ikuti seri favoritmu dan temukan bacaan berikutnya.'
  let hrefTarget = FALLBACK_LINK

  if (isLoading) {
    headingText = 'Memuat banner...'
    descriptionText = 'Sedang mengambil data banner aktif.'
  } else if (hasError) {
    headingText = 'Gagal memuat banner.'
    descriptionText = 'Terjadi kendala saat memuat data banner.'
  } else if (!banner) {
    headingText = 'Belum ada banner aktif.'
    descriptionText = 'Belum ada banner yang tersedia untuk ditampilkan saat ini.'
  } else {
    headingText = trimmedTitle || FALLBACK_TITLE
    hrefTarget = trimmedLink || FALLBACK_LINK
  }

  const showCtaButton = !isLoading && !hasError && Boolean(banner)

  return (
    <section className="px-3 py-4 sm:px-4 sm:py-5">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-violet-300/15 bg-[#292039] shadow-xl">
        {banner?.image ? (
          <img
            key={banner.id}
            src={banner.image}
            alt={trimmedTitle || 'Ellaria Featured'}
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
              {headingText}
            </h1>

            <p className="mt-3 max-w-md text-xs leading-relaxed text-white/70 sm:text-sm">
              {descriptionText}
            </p>

            {showCtaButton && (
              <Link
                href={hrefTarget}
                className="mt-5 inline-flex rounded-lg bg-violet-400 px-4 py-2.5 text-xs font-semibold text-[#171321] transition hover:bg-violet-300"
              >
                Jelajahi Sekarang
              </Link>
            )}
          </div>
        </div>

        {canNavigate && (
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
              {banners.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Pilih banner ${index + 1}`}
                  aria-current={index === safeIndex}
                  className={`h-1.5 rounded-full transition-all ${
                    index === safeIndex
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
