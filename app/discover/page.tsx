
import Link from 'next/link'
import {
  BookOpen,
  Users,
  Gift,
  Image as ImageIcon,
  Search,
  TrendingUp,
  Sparkles,
  ArrowUpRight,
  Compass,
} from 'lucide-react'

const destinations = [
  {
    title: 'Comics',
    description: 'Temukan manga, manhwa, manhua, novel, dan berbagai cerita.',
    href: '/search',
    icon: BookOpen,
    label: 'Explore stories',
  },
  {
    title: 'Posts',
    description: 'Lihat cerita, foto, tulisan, dan aktivitas pengguna Ellaria.',
    href: '/discover/posts',
    icon: ImageIcon,
    label: 'Community feed',
  },
  {
    title: 'People',
    description: 'Temukan kreator, uploader, dan pengguna baru untuk diikuti.',
    href: '/search?type=user',
    icon: Users,
    label: 'Find people',
  },
  {
    title: 'Sharing',
    description: 'Temukan kiriman dan item Shop yang dibagikan komunitas.',
    href: '/discover/sharing',
    icon: Gift,
    label: 'Community sharing',
  },
]

const shortcuts = [
  {
    title: 'Trending',
    description: 'Yang sedang populer',
    href: '/trending',
    icon: TrendingUp,
  },
  {
    title: 'New Series',
    description: 'Cerita yang baru hadir',
    href: '/new-series',
    icon: Sparkles,
  },
  {
    title: 'New Updates',
    description: 'Chapter terbaru',
    href: '/new-update',
    icon: BookOpen,
  },
]

export default function DiscoverPage() {
  return (
    <main className="min-h-screen bg-[#0c1421] px-4 pb-24 pt-24 text-white sm:px-6 md:pb-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sky-200">
            <Compass size={17} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
              Explore Ellaria
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Discover
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/45">
            Temukan cerita, kenali kreator, dan jelajahi aktivitas komunitas Ellaria.
          </p>

          <Link
            href="/search"
            className="mt-6 flex h-12 w-full max-w-xl items-center gap-3 rounded-2xl border border-sky-100/10 bg-white/[0.045] px-4 text-sm text-white/40 backdrop-blur-xl transition hover:border-sky-100/25 hover:bg-white/[0.07]"
          >
            <Search size={18} className="text-sky-200/70" />
            Cari komik, postingan, atau pengguna...
          </Link>
        </header>

        <section>
          <div className="mb-4">
            <h2 className="text-base font-semibold">Explore categories</h2>
            <p className="mt-1 text-xs text-white/40">
              Pilih apa yang ingin kamu jelajahi.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {destinations.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group relative overflow-hidden rounded-2xl border border-sky-100/10 bg-[#121f30]/75 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-sky-200/30 hover:bg-[#17283b]"
                >
                  <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-sky-200/[0.035] blur-2xl transition group-hover:bg-sky-200/[0.08]" />

                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-100/15 bg-sky-100/[0.07] text-sky-100">
                      <Icon size={21} />
                    </div>

                    <ArrowUpRight
                      size={18}
                      className="text-white/25 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-sky-200"
                    />
                  </div>

                  <div className="relative mt-5">
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.16em] text-sky-200/65">
                      {item.label}
                    </p>
                    <h3 className="text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-sm text-xs leading-5 text-white/45">
                      {item.description}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        <section className="mt-9">
          <div className="mb-4">
            <h2 className="text-base font-semibold">Quick explore</h2>
            <p className="mt-1 text-xs text-white/40">
              Akses cepat ke berbagai koleksi Ellaria.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {shortcuts.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 transition hover:border-sky-100/20 hover:bg-sky-100/[0.045]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100/[0.07] text-sky-200">
                    <Icon size={18} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white/85">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-[10px] text-white/40">
                      {item.description}
                    </span>
                  </span>

                  <ArrowUpRight size={15} className="text-white/30" />
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
    
