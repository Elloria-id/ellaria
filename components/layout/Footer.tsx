
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="px-3 pb-5 pt-4 sm:px-4">
      <div className="glass mx-auto max-w-7xl rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-4 text-white/50 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] sm:text-xs">
          <span>© {new Date().getFullYear()} Ellaria</span>
          <Link
            href="/terms"
            className="transition hover:text-white"
          >
            Terms
          </Link>
          <Link
            href="/privacy"
            className="transition hover:text-white"
          >
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  )
}
