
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
  Plus,
  Clock3,
} from 'lucide-react'

const destinations = [
  {
    title: 'Comics',
    description: 'Temukan manga, manhwa, manhua, novel, dan cerita lainnya.',
    href: '/search?type=series',
    icon: BookOpen,
    label: 'Jelajahi bacaan',
  },
  {
    title: 'Posts',
    description: 'Lihat Stories, foto, tulisan, dan aktivitas pengguna.',
    href: '/discover/posts',
    icon: ImageIcon,
    label: 'Buka Community Feed',
  },
  {
    title: 'People',
    description: 'Temukan kreator, pembaca, dan pengguna Ellaria.',
    href: '/search?type=user',
    icon: Users,
    label: 'Temukan pengguna',
  },
  {
    title: 'Sharing',
    description: 'Jelajahi giveaway dan item yang dibagikan komunitas.',
    href: '/discover/sharing',
    icon: Gift,
    label: 'Lihat Sharing',
  },
]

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
            Temukan bacaan baru, kenali pengguna lain, dan jelajahi
            berbagai aktivitas komunitas Ellaria.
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

        <section className="mb-9">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">
              Explore Categories
            </h2>
            <p className="mt-1 text-xs text-white/55">
              Empat bagian utama untuk menjelajahi Ellaria.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {destinations.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex min-h-[154px] flex-col rounded-2xl border border-white/10 bg-[#222e3b] p-5 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-sky-200/10 bg-sky-200/[0.08] text-sky-200">
                      <Icon size={23} />
                    </span>

                    <ArrowUpRight
                      size={19}
                      className="text-white/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-200"
                    />
                  </div>

                  <div className="mt-5">
                    <h3 className="text-lg font-semibold">
                      {item.title}
                    </h3>

                    <p className="mt-1 max-w-sm text-xs leading-5 text-white/55">
                      {item.description}
                    </p>
                  </div>

                  <span className="mt-4 text-xs font-medium text-sky-200">
                    {item.label}
                  </span>
                </Link>
              )
            })}
          </div>
        </section>

        <section className="mb-9">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Community Feed
              </h2>
              <p className="mt-1 text-xs text-white/55">
                Bagikan momen dan ikuti aktivitas komunitas.
              </p>
            </div>

            <Link
              href="/discover/posts"
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-sky-200 hover:text-sky-100"
            >
              Lihat semua
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#222e3b] p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-200/[0.08] text-sky-200">
                <ImageIcon size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">
                  Stories & Posts
                </h3>
                <p className="mt-1 text-xs leading-5 text-white/55">
                  Lihat cerita singkat, foto, tulisan, dan
                  postingan dari pengguna Ellaria.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {['Stories', 'Posts', 'Comments', 'Bookmarks'].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/[0.07] bg-white/[0.05] px-3 py-1.5 text-[11px] text-white/65"
                  >
                    {item}
                  </span>
                )
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/discover/posts"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-sky-200 px-4 text-xs font-semibold text-[#14202d] transition hover:bg-sky-100"
              >
                <ImageIcon size={15} />
                Buka Posts
              </Link>

              <Link
                href="/discover/posts/create"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-xs font-medium text-white/75 transition hover:bg-white/[0.1]"
              >
                <Plus size={15} />
                Buat Post
              </Link>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-3">
            <h2 className="text-lg font-semibold">
              Quick Explore
            </h2>
            <p className="mt-1 text-xs text-white/55">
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
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#222e3b] p-3 transition-colors hover:border-sky-200/30 hover:bg-[#293746]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-200/[0.08] text-sky-200">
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
    
