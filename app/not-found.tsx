
import Link from 'next/link'
import { SearchX, Home, Compass } from 'lucide-react'
import { ROUTES } from '@/lib/routes'

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-sky-200/10 bg-[#22364B] p-6 text-center shadow-lg sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-200/15 bg-sky-200/[0.07]">
          <SearchX
            size={26}
            strokeWidth={1.7}
            className="text-[#A8C9EE]"
            aria-hidden="true"
          />
        </div>

        <p className="mt-5 text-5xl font-bold tracking-tight text-[#A8C9EE]">
          404
        </p>

        <h1 className="mt-3 text-lg font-semibold text-[#F5F7FB]">
          Halaman tidak ditemukan
        </h1>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/60">
          Halaman yang kamu cari mungkin sudah dipindahkan,
          dihapus, atau alamatnya tidak tepat.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href={ROUTES.home}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#A8C9EE] px-4 py-2 text-sm font-semibold text-[#192838] transition hover:bg-[#BBD7F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
          >
            <Home size={16} aria-hidden="true" />
            Halaman utama
          </Link>

          <Link
            href={ROUTES.discover}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-sky-200/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#F5F7FB] transition hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
          >
            <Compass size={16} aria-hidden="true" />
            Jelajahi
          </Link>
        </div>
      </section>
    </main>
  )
}
    
