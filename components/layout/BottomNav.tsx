
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  Compass,
  PlusSquare,
  MessageCircle,
  User,
} from 'lucide-react'

const navItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Discover', href: '/search', icon: Compass },
  { label: 'Create', href: '/create', icon: PlusSquare },
  { label: 'Chat', href: '/chat', icon: MessageCircle },
  { label: 'Profile', href: '/profile', icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navigasi utama"
      className="
        fixed bottom-[calc(10px+env(safe-area-inset-bottom))]
        left-1/2 z-[90] w-[calc(100%-24px)] max-w-md
        -translate-x-1/2 overflow-hidden
        rounded-2xl border border-sky-100/15
        bg-[#0c1421]/90 shadow-[0_8px_40px_rgba(0,0,0,0.4)]
        backdrop-blur-2xl md:hidden
      "
    >
      <div className="flex h-[66px] items-center justify-around px-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href ||
                pathname.startsWith(\`\${item.href}/\`)

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={\`
                relative flex h-full min-w-0 flex-1
                flex-col items-center justify-center gap-1
                transition-colors
                \${active ? 'text-sky-100' : 'text-white/50'}
              \`}
            >
              <span
                className={\`
                  flex h-8 w-10 items-center justify-center
                  rounded-xl transition-colors
                  \${active ? 'bg-sky-200/10' : ''}
                \`}
              >
                <Icon size={20} strokeWidth={active ? 2.3 : 1.7} />
              </span>

              <span className="text-[10px] font-medium">
                {item.label}
              </span>

              {active && (
                <span className="absolute bottom-0 h-[2px] w-6 rounded-full bg-sky-200" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
    
