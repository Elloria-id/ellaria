
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  Home,
  Compass,
  Plus,
  ShoppingBag,
  MessageCircle,
  User,
} from 'lucide-react'

const creatorRoles = [
  'CREATOR',
  'TRANSLATOR',
  'FOUNDER',
  'ADMIN',
]

export function BottomNav() {
  const pathname = usePathname()
  const { data: session } = useSession()

  const rawRoles = [
    session?.user?.role,
    ...(session?.user?.roles ?? []),
  ]

  const userRoles = Array.from(
    new Set(
      rawRoles.filter(
        (role) => typeof role === 'string'
      )
    )
  ) as string[]

  const hasCreatorAccess = userRoles.some((role) =>
    creatorRoles.includes(role)
  )

  const navItems = [
    {
      label: 'Home',
      href: '/',
      icon: Home,
    },
    {
      label: 'Discover',
      href: '/discover',
      icon: Compass,
    },
    hasCreatorAccess
      ? {
          label: 'Create',
          href: '/create',
          icon: Plus,
        }
      : {
          label: 'Shop',
          href: '/shop',
          icon: ShoppingBag,
        },
    {
      label: 'Chat',
      href: '/community/chat',
      icon: MessageCircle,
    },
    {
      label: 'Profile',
      href: '/profile',
      icon: User,
    },
  ]

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-[calc(10px+env(safe-area-inset-bottom))] left-1/2 z-[90] w-[calc(100%-24px)] max-w-md -translate-x-1/2 overflow-hidden rounded-2xl border border-sky-100/15 bg-[#0c1421]/95 shadow-[0_8px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl md:hidden"
    >
      <div className="flex h-[66px] items-center justify-around px-1">
        {navItems.map((item) => {
          const Icon = item.icon

          const active =
            item.href === '/'
              ? pathname === '/'
              : item.href === '/community/chat'
                ? pathname === item.href ||
                  pathname.startsWith(`${item.href}/`)
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`)

          const isCreate = item.label === 'Create'

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={`relative flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1 ${
                active ? 'text-sky-100' : 'text-white/50'
              }`}
            >
              <span
                className={`flex h-8 w-10 items-center justify-center rounded-xl ${
                  active
                    ? 'bg-sky-200/10'
                    : isCreate
                      ? 'bg-sky-200/[0.07]'
                      : ''
                }`}
              >
                <Icon
                  size={20}
                  strokeWidth={active ? 2.3 : 1.7}
                />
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
    
