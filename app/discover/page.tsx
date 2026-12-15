
import Link from 'next/link'
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Clock3,
  Gift,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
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
    icon: Clock3,
  },
]

const exploreItems = [
  {
    title: 'Comics',
    description: 'Temukan manga, manhwa, manhua, novel, dan cerita lainnya.',
    href: '/search?type=series',
    icon: BookOpen,
    label: 'Jelajahi bacaan',
  },
  {
    title: 'People',
    description: 'Temukan kreator, pembaca, dan pengguna Ellaria.',
    href: '/search?type=user',
    icon: Users,
    label: 'Temukan pengguna',
  },
]

const cardStyle =
  'rounded-2xl border border-sky-100/10 bg-[#22364B]'

export default function DiscoverPage() {
  return (
    <main className="min-h-screen bg-[#192838] px-3 pb-24 pt-24 text-[#F5F7FB] sm:px-5 md:pb-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/75">
            Explore Ellaria
          </p>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Discover
          </h1>

          <p className="mt-1.5 max-w-lg text-xs leading-5 text-white/55 sm:text-sm">
            Temukan bacaan baru, kenali pengguna lain, dan
            jelajahi aktivitas komunitas Ellaria.
          </p>

          <Link
            href="/search"
            className="mt-4 flex h-11 items-center gap-3 rounded-xl border border-sky-100/10 bg-[#22364B] px-3.5 text-xs text-white/50 transition hover:border-sky-200/25 hover:bg-[#293F56]"
          >
            <Search size={16} className="text-sky-200" />
            <span className="flex-1">
              Cari komik, pengguna, postingan...
            </span>
            <ChevronRight size={15} />
          </Link>
        </header>

        <section className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">
                Posts & Stories
              </h2>
              <p className="mt-1 text-[11px] text-white/50">
                Community Feed Ellaria
              </p>
            </div>

            <Link
              href="/discover/posts"
              className="flex items-center gap-1 text-[11px] font-medium text-sky-200"
            >
              Lihat semua
              <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className={`${cardStyle} p-3.5 sm:p-4`}>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-100/10 bg-sky-200/[0.07] text-sky-200">
                <ImageIcon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">
                  Community Feed
                </h3>
                <p className="mt-1 text-[11px] leading-5 text-white/55">
                  Lihat Stories, foto, tulisan, dan aktivitas
                  pengguna Ellaria.
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {['Stories', 'Posts', 'Comments', 'Bookmarks'].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-sky-100/10 bg-white/[0.035] px-2.5 py-1 text-[10px] text-white/65"
                  >
                    {item}
                  </span>
                )
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <Link
                href="/discover/posts"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#A8C9EE] px-3 text-[11px] font-semibold text-[#192838] transition hover:bg-[#C0D8F3]"
              >
                <ImageIcon size={14} />
                Buka Posts
              </Link>

              <Link
                href="/discover/posts/create"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-100/10 bg-white/[0.04] px-3 text-[11px] font-medium text-white/80 transition hover:bg-white/[0.08]"
              >
                <Plus size={14} />
                Buat Post
              </Link>
            </div>
          </div>
        </section>

        <section className="mb-6">
          <div className="mb-3">
            <h2 className="text-base font-semibold">
              Sharing Community
            </h2>
            <p className="mt-1 text-[11px] text-white/50">
              Berbagi dan temukan item dari komunitas.
            </p>
          </div>

          <Link
            href="/discover/sharing"
            className={`${cardStyle} group flex items-center gap-3 p-3.5 transition hover:border-sky-200/25 hover:bg-[#293F56]`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-100/10 bg-sky-200/[0.07] text-sky-200">
              <Gift size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold">
                Sharing & Giveaway
              </h3>
              <p className="mt-1 text-[11px] text-white/50">
                Lihat item yang dibagikan dan riwayat klaim.
              </p>
            </div>

            <ChevronRight
              size={17}
              className="shrink-0 text-white/40 transition group-hover:text-sky-200"
            />
          </Link>
        </section>

        <section className="mb-6">
          <div className="mb-3">
            <h2 className="text-base font-semibold">
              Explore
            </h2>
            <p className="mt-1 text-[11px] text-white/50">
              Temukan bacaan dan orang baru.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {exploreItems.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`${cardStyle} group flex min-h-[132px] flex-col p-3 transition hover:border-sky-200/25 hover:bg-[#293F56]`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-100/10 bg-sky-200/[0.07] text-sky-200">
                      <Icon size={18} />
                    </span>

                    <ArrowUpRight
                      size={15}
                      className="text-white/35 transition group-hover:text-sky-200"
                    />
                  </div>

                  <h3 className="mt-3 text-sm font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-[10px] leading-4 text-white/50">
                    {item.description}
                  </p>

                  <span className="mt-auto pt-3 text-[10px] font-medium text-sky-200">
                    {item.label}
                  </span>
                </Link>
              )
            })}
          </div>
        </section>

        <section>
          <div className="mb-3">
            <h2 className="text-base font-semibold">
              Quick Explore
            </h2>
            <p className="mt-1 text-[11px] text-white/50">
              Akses cepat ke koleksi dan pembaruan Ellaria.
            </p>
          </div>

          <div className="space-y-2">
            {shortcuts.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`${cardStyle} flex items-center gap-3 p-3 transition hover:border-sky-200/25 hover:bg-[#293F56]`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-100/10 bg-sky-200/[0.07] text-sky-200">
                    <Icon size={17} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-white/50">
                      {item.description}
                    </span>
                  </span>

                  <ChevronRight
                    size={16}
                    className="text-white/40"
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
      
