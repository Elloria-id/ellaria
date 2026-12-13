
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="py-3 text-center text-xs text-gray-400">
      <div className="container mx-auto px-3">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>© {new Date().getFullYear()} Ellaria</span>
          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-white">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  )
}
