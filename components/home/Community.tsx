import Link from 'next/link'
import {
  ArrowRight,
  MessagesSquare,
  Users,
  BookOpen,
  MessageCircle,
} from 'lucide-react'

const features = [
  {
    icon: MessageCircle,
    title: 'Community Feed',
    description: 'Berbagi cerita, rekomendasi, dan postingan.',
  },
  {
    icon: MessagesSquare,
    title: 'Global Chat',
    description: 'Mengobrol langsung dengan pengguna Ellaria.',
  },
  {
    icon: BookOpen,
    title: 'Series Community',
    description: 'Diskusi bersama penggemar series favorit.',
  },
]

export default function Community() {
  return (
    <section className="px-3 py-6 sm:px-4">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-2xl border border-[#B98AFF]/20 bg-gradient-to-br from-[#292039] via-[#241c32] to-[#171321] p-4 sm:p-6">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#B98AFF]/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B98AFF]/15 text-[#B98AFF]">
                <Users size={19} />
              </div>

              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B98AFF]">
                Connect with everyone
              </span>
            </div>

            <div className="mt-4 max-w-xl">
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                Ellaria Community
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-white/55 sm:text-sm">
                Bukan hanya tempat membaca. Temukan teman, bagikan pendapat,
                dan ikut menjadi bagian dari komunitas Ellaria.
              </p>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon

                return (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-white/10 bg-white/[0.035] p-3"
                  >
                    <Icon size={17} className="text-[#B98AFF]" />

                    <h3 className="mt-2 text-xs font-semibold text-white">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-[10px] leading-relaxed text-white/45">
                      {feature.description}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/community"
                className="inline-flex items-center gap-2 rounded-xl bg-[#B98AFF] px-4 py-2.5 text-xs font-semibold text-[#171321] transition hover:bg-[#c9a6ff]"
              >
                Jelajahi Community
                <ArrowRight size={14} />
              </Link>

              <Link
                href="/community/chat"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <MessagesSquare size={14} />
                Global Chat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
