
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
    description: 'Berbagi cerita dan rekomendasi.',
  },
  {
    icon: MessagesSquare,
    title: 'Global Chat',
    description: 'Mengobrol dengan pengguna Ellaria.',
  },
  {
    icon: BookOpen,
    title: 'Series Community',
    description: 'Diskusi bersama penggemar series.',
  },
]

export default function Community() {
  return (
    <section className="px-3 py-4 sm:px-4 sm:py-5">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-2xl border border-[#B98AFF]/20 bg-gradient-to-br from-[#292039] via-[#241c32] to-[#171321] p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#B98AFF]/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B98AFF]/15 text-[#B98AFF]">
                <Users size={17} />
              </div>

              <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#B98AFF]">
                Connect with everyone
              </span>
            </div>

            <div className="mt-3 max-w-xl">
              <h2 className="text-lg font-bold text-white sm:text-2xl">
                Ellaria Community
              </h2>

              <p className="mt-1.5 text-[11px] leading-relaxed text-white/55 sm:text-sm">
                Bukan hanya tempat membaca. Temukan teman, bagikan pendapat,
                dan ikut menjadi bagian dari komunitas Ellaria.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {features.map((feature) => {
                const Icon = feature.icon

                return (
                  <div
                    key={feature.title}
                    className="min-w-0 rounded-lg border border-white/10 bg-white/[0.035] p-2.5 sm:p-3"
                  >
                    <Icon size={16} className="text-[#B98AFF]" />

                    <h3 className="mt-2 text-[10px] font-semibold leading-tight text-white sm:text-xs">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-[9px] leading-relaxed text-white/45 sm:text-[10px]">
                      {feature.description}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/community"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B98AFF] px-3.5 py-2 text-[10px] font-semibold text-[#171321] transition hover:bg-[#c9a6ff] sm:text-xs"
              >
                Jelajahi Community
                <ArrowRight size={13} />
              </Link>

              <Link
                href="/community/chat"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-[10px] font-semibold text-white transition hover:bg-white/10 sm:text-xs"
              >
                <MessagesSquare size={13} />
                Global Chat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
