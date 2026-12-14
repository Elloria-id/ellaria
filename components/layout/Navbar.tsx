
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import {
  Search,
  Menu,
  X,
  User,
  LogOut,
  Bell,
  BookOpen,
  Trophy,
  Users,
  ShoppingBag,
  Settings,
  Compass,
  ChevronDown,
  Coins,
  Gift,
  Bookmark,
  History,
  Crown,
  TrendingUp,
  Sparkles,
  CalendarDays,
} from 'lucide-react'

const exploreLinks = [
  { href: '/trending', label: 'Trending', icon: TrendingUp },
  { href: '/new-series', label: 'New Series', icon: Sparkles },
  { href: '/new-update', label: 'New Updates', icon: BookOpen },
]

const libraryLinks = [
  { href: '/bookmark', label: 'Bookmark', icon: Bookmark },
  { href: '/history', label: 'Reading History', icon: History },
]

const rewardLinks = [
  { href: '/coins', label: 'Ellaria Coins', icon: Coins },
  { href: '/daily-reward', label: 'Daily Reward', icon: Gift },
  { href: '/vip', label: 'VIP Membership', icon: Crown },
]

export function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!session) {
      setUnreadNotifications(0)
      return
    }

    const controller = new AbortController()

    async function loadNotifications() {
      try {
        const res = await fetch(
          '/api/notifications?unread=true&limit=1',
          {
            cache: 'no-store',
            signal: controller.signal,
          }
        )

        const data = await res.json()

        if (res.ok && data.success) {
          setUnreadNotifications(
            Math.max(0, Number(data.unreadCount) || 0)
          )
        }
      } catch (error) {
        if (
          error instanceof Error &&
          error.name === 'AbortError'
        ) {
          return
        }

        setUnreadNotifications(0)
      }
    }

    void loadNotifications()

    return () => controller.abort()
  }, [session])

  useEffect(() => {
    setMenuOpen(false)
    setProfileOpen(false)
  }, [pathname])

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(`${href}/`)

  const closeMenus = () => {
    setMenuOpen(false)
    setProfileOpen(false)
  }

  const primaryLinks = [
    { href: '/discover', label: 'Discover', icon: Compass },
    { href: '/leaderboard', label: 'Ranking', icon: Trophy },
    { href: '/community', label: 'Community', icon: Users },
    { href: '/shop', label: 'Shop', icon: ShoppingBag },
  ]

  const glassButton =
    'flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-100/15 bg-sky-100/[0.05] text-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl transition hover:border-sky-100/25 hover:bg-sky-100/[0.12] hover:text-white'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] border-b transition-all duration-300 ${
        scrolled || menuOpen || profileOpen
          ? 'border-sky-100/15 bg-[#0c1421]/85 shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-2xl'
          : 'border-sky-100/[0.08] bg-[#0c1421]/65 backdrop-blur-xl'
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />

      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-sky-100/20 bg-sky-100/[0.1] text-sky-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl">
            <BookOpen size={19} />
          </span>

          <span className="font-semibold tracking-[0.16em] text-white">
            ELLARIA
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-2xl border border-sky-100/10 bg-sky-100/[0.035] p-1 backdrop-blur-xl md:flex">
          {primaryLinks.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                  active
                    ? 'border-sky-100/15 bg-sky-100/[0.12] text-sky-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]'
                    : 'border-transparent text-white/60 hover:bg-sky-100/[0.07] hover:text-white'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/search"
            onClick={closeMenus}
            aria-label="Search"
            className={glassButton}
          >
            <Search size={19} />
          </Link>

          {session && (
            <Link
              href="/notifications"
              onClick={closeMenus}
              aria-label="Notifications"
              className={`${glassButton} relative`}
            >
              <Bell size={19} />

              {unreadNotifications > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[#0c1421] bg-sky-200 px-1 text-[9px] font-bold text-[#0c1421]">
                  {unreadNotifications > 9
                    ? '9+'
                    : unreadNotifications}
                </span>
              )}
            </Link>
          )}

          {session ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(!profileOpen)
                  setMenuOpen(false)
                }}
                aria-label="Profile menu"
                aria-expanded={profileOpen}
                className="flex h-10 items-center gap-2 rounded-2xl border border-sky-100/15 bg-sky-100/[0.05] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl transition hover:bg-sky-100/[0.12]"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-sky-100/25 bg-sky-100/10">
                  {session.user?.avatar ? (
                    <img
                      src={session.user.avatar}
                      alt="Avatar"
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <User size={16} className="text-sky-100" />
                  )}
                </span>

                <ChevronDown
                  size={14}
                  className="hidden text-white/50 sm:block"
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-sky-100/15 bg-[#111d2d]/95 p-2 shadow-[0_16px_50px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
                  <div className="border-b border-white/10 px-3 py-3">
                    <p className="truncate text-sm font-semibold text-white">
                      {session.user?.username || 'User'}
                    </p>

                    <p className="truncate text-xs text-white/45">
                      {session.user?.email}
                    </p>
                  </div>

                  <DropdownLink
                    href="/profile"
                    label="My Profile"
                    icon={<User size={17} />}
                    onClick={closeMenus}
                  />

                  <DropdownLink
                    href="/settings"
                    label="Settings"
                    icon={<Settings size={17} />}
                    onClick={closeMenus}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      closeMenus()
                      signOut()
                    }}
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-300 transition hover:bg-red-400/10"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-2xl border border-sky-100/20 bg-sky-100/[0.1] px-4 py-2.5 text-sm font-semibold text-sky-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-xl transition hover:bg-sky-100/[0.16]"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => {
              setMenuOpen(!menuOpen)
              setProfileOpen(false)
            }}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className={`${glassButton} md:hidden`}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-sky-100/10 bg-[#0c1421]/95 px-4 py-4 shadow-xl backdrop-blur-2xl md:hidden">
          <div className="mx-auto max-w-7xl space-y-5">
            <section>
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/60">
                Menu utama
              </p>

              <div className="space-y-1">
                {primaryLinks.map((item) => (
                  <MenuLink
                    key={item.href}
                    {...item}
                    active={isActive(item.href)}
                    onClick={closeMenus}
                  />
                ))}
              </div>
            </section>

            <section>
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/60">
                Jelajahi
              </p>

              <div className="grid grid-cols-2 gap-2">
                {exploreLinks.map((item) => (
                  <MenuLink
                    key={item.href}
                    {...item}
                    active={isActive(item.href)}
                    onClick={closeMenus}
                    compact
                  />
                ))}
              </div>
            </section>

            {session && (
              <>
                <section>
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/60">
                    Perpustakaan
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {libraryLinks.map((item) => (
                      <MenuLink
                        key={item.href}
                        {...item}
                        active={isActive(item.href)}
                        onClick={closeMenus}
                        compact
                      />
                    ))}
                  </div>
                </section>

                <section>
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/60">
                    Reward dan keanggotaan
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {rewardLinks.map((item) => (
                      <MenuLink
                        key={item.href}
                        {...item}
                        active={isActive(item.href)}
                        onClick={closeMenus}
                        compact
                      />
                    ))}
                  </div>
                </section>

                <section>
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-200/60">
                    Akun
                  </p>

                  <div className="space-y-1">
                    <MenuLink
                      href="/profile"
                      label="My Profile"
                      icon={User}
                      active={isActive('/profile')}
                      onClick={closeMenus}
                    />

                    <MenuLink
                      href="/settings"
                      label="Settings"
                      icon={Settings}
                      active={isActive('/settings')}
                      onClick={closeMenus}
                    />

                    <MenuLink
                      href="/notifications"
                      label="Notifications"
                      icon={Bell}
                      active={isActive('/notifications')}
                      onClick={closeMenus}
                    />
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function MenuLink({
  href,
  label,
  icon: Icon,
  active,
  onClick,
  compact = false,
}: {
  href: string
  label: string
  icon: React.ElementType
  active: boolean
  onClick: () => void
  compact?: boolean
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-xl border transition ${
        compact
          ? 'min-h-[54px] px-3 py-3 text-xs'
          : 'px-4 py-3 text-sm'
      } ${
        active
          ? 'border-sky-100/15 bg-sky-100/[0.12] text-sky-100'
          : 'border-transparent text-white/70 hover:border-sky-100/10 hover:bg-sky-100/[0.06] hover:text-white'
      }`}
    >
      <Icon size={compact ? 17 : 18} />
      <span className="min-w-0">{label}</span>
    </Link>
  )
}

function DropdownLink({
  href,
  label,
  icon,
  onClick,
}: {
  href: string
  label: string
  icon: React.ReactNode
  onClick: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-sky-100/[0.08] hover:text-sky-100"
    >
      {icon}
      {label}
    </Link>
  )
}
    
