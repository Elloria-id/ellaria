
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
  ChevronRight,
} from 'lucide-react'

const shortcuts = [
  {
    title: 'Trending',
    description: 'Cerita yang sedang populer',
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
    <main className="min-h-screen bg-[#18212c] px-4 pb-24 pt-24 text-white sm:px-6 md:pb-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sky-200">
            <Compass size={17} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Explore Ellaria
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Discover
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">
            Temukan cerita, kenali kreator, dan jelajahi komunitas Ellaria.
          </p>

          <Link
            href="/search"
            className="mt-6 flex h-12 w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#222e3b] px-4 text-sm text-white/55 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
          >
            <Search size={18} className="text-sky-200" />
            <span className="flex-1">
              Cari komik, pengguna, postingan...
            </span>
            <ChevronRight size={17} />
          </Link>
        </header>

        <section className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Postingan</h2>
              <p className="mt-1 text-xs text-white/55">
                Cerita dan aktivitas komunitas Ellaria.
              </p>
            </div>

            <Link
              href="/discover/posts"
              className="flex items-center gap-1 text-xs font-medium text-sky-200 hover:text-sky-100"
            >
              Jelajahi
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <Link
            href="/discover/posts"
            className="group block rounded-2xl border border-white/10 bg-[#222e3b] p-5 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-200/10 text-sky-200">
                <ImageIcon size={23} />
              </div>

              <ArrowUpRight
                size={19}
                className="text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>

            <h3 className="mt-5 text-xl font-semibold">
              Community Feed
            </h3>

            <p className="mt-2 max-w-lg text-sm leading-6 text-white/60">
              Lihat Stories, foto, tulisan, dan berbagai postingan dari pengguna Ellaria.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/[0.07] px-3 py-1.5 text-xs text-white/70">
                Stories
              </span>
              <span className="rounded-full bg-white/[0.07] px-3 py-1.5 text-xs text-white/70">
                Posts
              </span>
              <span className="rounded-full bg-white/[0.07] px-3 py-1.5 text-xs text-white/70">
                Community
              </span>
            </div>
          </Link>
        </section>

        <section className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Bagi-bagi</h2>
              <p className="mt-1 text-xs text-white/55">
                Berbagi dan temukan kesempatan baru.
              </p>
            </div>

            <Link
              href="/discover/sharing"
              className="flex items-center gap-1 text-xs font-medium text-sky-200 hover:text-sky-100"
            >
              Lihat
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <Link
            href="/discover/sharing"
            className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#222e3b] p-4 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-200/10 text-amber-200">
              <Gift size={26} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">Sharing Community</h3>
              <p className="mt-1 text-xs leading-5 text-white/55">
                Temukan giveaway dan item yang dibagikan komunitas.
              </p>
            </div>

            <ChevronRight
              size={19}
              className="shrink-0 text-white/40"
            />
          </Link>
        </section>

        <section className="mb-8">
          <div className="mb-3">
            <h2 className="text-lg font-semibold">Jelajahi Ellaria</h2>
            <p className="mt-1 text-xs text-white/55">
              Temukan bacaan dan pengguna baru.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/search"
              className="group rounded-2xl border border-white/10 bg-[#222e3b] p-4 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-200/10 text-violet-200">
                <BookOpen size={21} />
              </div>

              <h3 className="mt-4 font-semibold">Comics</h3>
              <p className="mt-1 text-xs leading-5 text-white/55">
                Temukan manga, manhwa, dan cerita lainnya.
              </p>

              <div className="mt-4 flex items-center gap-1 text-xs text-sky-200">
                Jelajahi
                <ArrowUpRight size={14} />
              </div>
            </Link>

            <Link
              href="/search?type=user"
              className="group rounded-2xl border border-white/10 bg-[#222e3b] p-4 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-200/10 text-emerald-200">
                <Users size={21} />
              </div>

              <h3 className="mt-4 font-semibold">People</h3>
              <p className="mt-1 text-xs leading-5 text-white/55">
                Temukan kreator dan pengguna Ellaria.
              </p>

              <div className="mt-4 flex items-center gap-1 text-xs text-sky-200">
                Lihat
                <ArrowUpRight size={14} />
              </div>
            </Link>
          </div>
        </section>

        <section>
          <div className="mb-3">
            <h2 className="text-lg font-semibold">Quick Explore</h2>
            <p className="mt-1 text-xs text-white/55">
              Akses cepat ke koleksi Ellaria.
            </p>
          </div>

          <div className="space-y-2">
            {shortcuts.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222e3b] p-3 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-200/10 text-sky-200">
                    <Icon size={19} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-xs text-white/55">
                      {item.description}
                    </span>
                  </span>

                  <ChevronRight size={17} className="text-white/40" />
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
    
