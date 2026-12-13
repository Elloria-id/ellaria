
import Link from 'next/link'
import {
  BookOpen,
  TrendingUp,
  Users,
  MessageCircle,
  ShoppingBag,
  Trophy,
  PenSquare,
  Compass,
  Sparkles,
} from 'lucide-react'

const categories = [
  {
    title: 'Comics',
    description: 'Temukan manga, manhwa, manhua, dan cerita lainnya.',
    href: '/search',
    icon: BookOpen,
    color: 'text-violet-300',
  },
  {
    title: 'Trending',
    description: 'Lihat seri yang sedang populer di Ellaria.',
    href: '/trending',
    icon: TrendingUp,
    color: 'text-pink-300',
  },
  {
    title: 'New Series',
    description: 'Jelajahi seri yang baru diterbitkan.',
    href: '/new-series',
    icon: Sparkles,
    color: 'text-amber-200',
  },
  {
    title: 'New Update',
    description: 'Ikuti chapter terbaru dari berbagai seri.',
    href: '/new-update',
    icon: BookOpen,
    color: 'text-sky-300',
  },
  {
    title: 'Rankings',
    description: 'Lihat peringkat pembaca dan kontributor.',
    href: '/leaderboard',
    icon: Trophy,
    color: 'text-yellow-300',
  },
  {
    title: 'Community Feed',
    description: 'Temukan postingan dan aktivitas komunitas.',
    href: '/community',
    icon: Users,
    color: 'text-emerald-300',
  },
  {
    title: 'Chat',
    description: 'Buka ruang percakapan bersama komunitas.',
    href: '/community/chat',
    icon: MessageCircle,
    color: 'text-cyan-300',
  },
  {
    title: 'Shop',
    description: 'Jelajahi koleksi kosmetik dan item Ellaria.',
    href: '/shop',
    icon: ShoppingBag,
    color: 'text-rose-300',
  },
  {
    title: 'Create',
    description: 'Mulai perjalananmu sebagai kreator Ellaria.',
    href: '/create',
    icon: PenSquare,
    color: 'text-orange-300',
  },
]

export default function DiscoverPage() {
  return (
    <main className="min-h-screen bg-[#171321] px-3 py-7 text-white sm:px-5">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7">
          <div className="mb-2 flex items-center gap-2 text-violet-300">
            <Compass size={16} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Explore Ellaria
            </span>
          </div>

          <h1 className="text-2xl font-bold">Discover</h1>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/45">
            Jelajahi cerita, komunitas, kreator, dan berbagai hal menarik
            lainnya di Ellaria.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group rounded-xl border border-white/10 bg-[#292039]/65 p-4 transition hover:border-violet-300/30 hover:bg-[#302543]"
              >
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-white/5">
                  <Icon size={18} className={item.color} />
                </div>

                <h2 className="text-sm font-semibold text-white/90 group-hover:text-violet-200">
                  {item.title}
                </h2>

                <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">
                  {item.description}
                </p>
              </Link>
            )
          })}
        </div>
      </div>
    </main>
  )
}
