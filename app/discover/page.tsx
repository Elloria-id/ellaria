
'use client'

import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Compass,
  Gift,
  Image as ImageIcon,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  Clock3,
  PenSquare,
} from 'lucide-react'

const quickExplore = [
  {
    title: 'Trending',
    description: 'Lihat yang sedang ramai dibaca.',
    href: '/trending',
    icon: TrendingUp,
  },
  {
    title: 'New Series',
    description: 'Temukan komik yang baru hadir.',
    href: '/new-series',
    icon: Sparkles,
  },
  {
    title: 'New Updates',
    description: 'Ikuti chapter terbaru.',
    href: '/new-update',
    icon: Clock3,
  },
]

const exploreItems = [
  {
    title: 'Comics',
    description: 'Jelajahi manga, manhwa, dan berbagai series.',
    href: '/search?type=series',
    icon: BookOpen,
  },
  {
    title: 'People',
    description: 'Temukan creator dan pengguna Ellaria.',
    href: '/search?type=user',
    icon: Users,
  },
]

export default function DiscoverPage() {
  return (
    <main className="min-h-screen bg-[#192838] text-[#F5F7FB]">
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">

        {/* Header */}
        <section className="space-y-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A8C9EE]">
              Explore Ellaria
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Discover
            </h1>
            <p className="mt-1 text-sm text-[#AAB9C9]">
              Temukan cerita, creator, dan komunitas baru.
            </p>
          </div>

          <form action="/search" method="GET" className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#91A8C1]"
            />
            <input
              type="search"
              name="q"
              placeholder="Cari komik, creator, atau pengguna..."
              className="h-11 w-full rounded-xl border border-[#A8C9EE]/15 bg-[#22364B] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-[#91A2B5] focus:border-[#A8C9EE]/60"
            />
          </form>
        </section>

        {/* Posts & Stories */}
        <section className="rounded-2xl border border-[#A8C9EE]/15 bg-[#22364B] p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A8C9EE]/10 text-[#A8C9EE]">
                <ImageIcon size={20} />
              </div>
              <div>
                <h2 className="font-semibold">Posts & Stories</h2>
                <p className="text-xs text-[#AAB9C9]">
                  Community Feed
                </p>
              </div>
            </div>
            <Link
              href="/discover/posts"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#A8C9EE] hover:text-white"
            >
              Lihat Posts <ArrowRight size={14} />
            </Link>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#C0CCDA]">
            Bagikan cerita, ilustrasi, foto, dan aktivitasmu bersama komunitas Ellaria.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/discover/posts"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#A8C9EE] px-3 text-xs font-semibold text-[#192838] transition hover:bg-[#C3DAF5]"
            >
              <Compass size={15} />
              Buka Community Feed
            </Link>
            <Link
              href="/discover/posts/create"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#A8C9EE]/20 bg-[#192838]/40 px-3 text-xs font-medium text-[#DCE9F7] transition hover:bg-[#192838]"
            >
              <PenSquare size={15} />
              Buat Post
            </Link>
          </div>
        </section>

        {/* Sharing Community */}
        <section className="rounded-2xl border border-[#A8C9EE]/15 bg-[#22364B] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A8C9EE]/10 text-[#A8C9EE]">
                <Gift size={20} />
              </div>
              <div>
                <h2 className="font-semibold">Sharing Community</h2>
                <p className="text-xs text-[#AAB9C9]">
                  Berbagi bersama komunitas
                </p>
              </div>
            </div>
            <Link
              href="/discover/sharing"
              aria-label="Buka Sharing Community"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#A8C9EE] transition hover:bg-[#A8C9EE]/10"
            >
              <ArrowRight size={18} />
            </Link>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#C0CCDA]">
            Temukan giveaway dan kesempatan berbagi dari pengguna Ellaria.
          </p>

          <Link
            href="/discover/sharing"
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-[#A8C9EE]/20 bg-[#192838]/40 px-3 text-xs font-medium text-[#DCE9F7] transition hover:bg-[#192838]"
          >
            Jelajahi Sharing Community
            <ArrowRight size={14} />
          </Link>
        </section>

        {/* Explore */}
        <section className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">Explore</h2>
            <p className="text-xs text-[#AAB9C9]">
              Jelajahi dunia Ellaria.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {exploreItems.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-[#A8C9EE]/15 bg-[#22364B] p-4 transition hover:border-[#A8C9EE]/35 hover:bg-[#29415A]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#A8C9EE]/10 text-[#A8C9EE]">
                    <Icon size={21} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#AAB9C9]">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="shrink-0 text-[#829BB5] transition group-hover:translate-x-1 group-hover:text-[#A8C9EE]"
                  />
                </Link>
              )
            })}
          </div>
        </section>

        {/* Quick Explore */}
        <section className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">Quick Explore</h2>
            <p className="text-xs text-[#AAB9C9]">
              Temukan pilihan menarik dengan cepat.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#A8C9EE]/15 bg-[#22364B]">
            {quickExplore.map((item, index) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`group flex items-center gap-3 px-4 py-3 transition hover:bg-[#29415A] ${
                    index !== quickExplore.length - 1
                      ? 'border-b border-[#A8C9EE]/10'
                      : ''
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#A8C9EE]/10 text-[#A8C9EE]">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-[#AAB9C9]">
                      {item.description}
                    </p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="shrink-0 text-[#829BB5] transition group-hover:translate-x-1 group-hover:text-[#A8C9EE]"
                  />
                </Link>
              )
            })}
          </div>
        </section>

      </div>
    </main>
  )
}
    
