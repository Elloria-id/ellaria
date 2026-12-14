
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import {
  ArrowLeft,
  Settings,
  UserRound,
  Bell,
  Archive,
  ChevronRight,
  ShieldCheck,
  Loader2,
} from 'lucide-react'

const SETTINGS_ITEMS = [
  {
    title: 'Pengaturan Profil',
    description: 'Ubah informasi profil, foto, dan bio akunmu.',
    href: '/settings/profile',
    icon: UserRound,
  },
  {
    title: 'Notifikasi',
    description: 'Atur kategori pemberitahuan dan mode Jangan Ganggu.',
    href: '/settings/notifications',
    icon: Bell,
  },
  {
    title: 'Arsip Story',
    description: 'Lihat, terbitkan ulang, atau hapus Story yang tersimpan.',
    href: '/settings/story-archive',
    icon: Archive,
  },
]

export default function SettingsPage() {
  const router = useRouter()
  const { status } = useSession()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
    }
  }, [status, router])

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#05070a] text-white">
        <div className="flex items-center gap-3 text-sm text-white/50">
          <Loader2 className="h-5 w-5 animate-spin text-[#A78BFA]" />
          Memuat pengaturan...
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#05070a] px-4 pb-12 pt-8 text-white">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/profile"
          className="mb-7 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white/60 transition hover:border-[#A78BFA]/30 hover:text-[#A78BFA]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Profil
        </Link>

        <header className="mb-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#A78BFA]/20 bg-[#A78BFA]/10 text-[#A78BFA]">
            <Settings className="h-6 w-6" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Pengaturan
          </h1>

          <p className="mt-2 text-sm leading-6 text-white/45">
            Kelola preferensi dan pengaturan akun Ellaria kamu
            dari satu tempat.
          </p>
        </header>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/35">
              Akun dan Preferensi
            </h2>
            <span className="text-xs text-white/30">
              {SETTINGS_ITEMS.length} menu
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b1016]">
            {SETTINGS_ITEMS.map((item, index) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center gap-4 p-4 transition hover:bg-white/[0.04] sm:p-5 ${
                    index !== SETTINGS_ITEMS.length - 1
                      ? 'border-b border-white/[0.07]'
                      : ''
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#A78BFA]/15 bg-[#A78BFA]/[0.08] text-[#A78BFA] transition group-hover:border-[#A78BFA]/30 group-hover:bg-[#A78BFA]/15">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-white/90">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-white/40">
                      {item.description}
                    </p>
                  </div>

                  <ChevronRight className="h-5 w-5 shrink-0 text-white/25 transition group-hover:translate-x-0.5 group-hover:text-[#A78BFA]" />
                </Link>
              )
            })}
          </div>
        </section>

        <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A78BFA]" />
            <div>
              <h3 className="text-sm font-medium text-white/75">
                Pengaturan akun
              </h3>
              <p className="mt-1 text-xs leading-5 text-white/40">
                Beberapa preferensi disimpan pada akunmu dan
                dapat digunakan kembali saat kamu masuk dari
                perangkat lain.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-white/25">
          Ellaria Settings
        </p>
      </div>
    </main>
  )
}
    
