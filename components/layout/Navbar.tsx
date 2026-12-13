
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
} from 'lucide-react'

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
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!session) {
      setUnreadNotifications(0)
      return
    }

    const controller = new AbortController()

    const loadNotifications = async () => {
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
        ) return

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

  const links = [
    { href: '/search', label: 'Discover', icon: Compass },
    { href: '/leaderboard', label: 'Ranking', icon: Trophy },
    { href: '/community', label: 'Community', icon: Users },
    { href: '/shop', label: 'Shop', icon: ShoppingBag },
  ]

  return (
    <header
      className={`
        fixed inset-x-0 top-0 z-[100]
        border-b transition-all duration-300
        ${
          scrolled || menuOpen || profileOpen
            ? 'border-white/10 bg-[#171321]/95 shadow-lg backdrop-blur-xl'
            : 'border-white/5 bg-[#171321]/85 backdrop-blur-lg'
        }
      `}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-400/10 text-violet-200">
            <BookOpen size={19} />
          </span>

          <span className="font-semibold tracking-[0.16em] text-white">
            ELLARIA
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-2 rounded-xl px-3 py-2
                  text-sm transition
                  ${
                    active
                      ? 'bg-violet-400/15 text-violet-200'
                      : 'text-white/65 hover:bg-white/5 hover:text-white'
                  }
                `}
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
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/75 transition hover:bg-violet-400/10 hover:text-violet-200"
          >
            <Search size={19} />
          </Link>

          {session && (
            <Link
              href="/notifications"
              onClick={closeMenus}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/75 transition hover:bg-violet-400/10 hover:text-violet-200"
            >
              <Bell size={19} />

              {unreadNotifications > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-400 px-1 text-[9px] font-bold text-[#171321]">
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
                onClick={() => {
                  setProfileOpen(!profileOpen)
                  setMenuOpen(false)
                }}
                aria-label="Profile menu"
                aria-expanded={profileOpen}
                className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1.5 transition hover:border-violet-300/30"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-violet-300/40 bg-violet-400/15">
                  {session.user?.avatar ? (
                    <img
                      src={session.user.avatar}
                      alt="Avatar"
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <User size={16} className="text-violet-200" />
                  )}
                </span>

                <ChevronDown
                  size={14}
                  className="hidden text-white/50 sm:block"
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 rounded-2xl border border-white/10 bg-[#292039] p-2 shadow-2xl">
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
                  />

                  <DropdownLink
                    href="/settings"
                    label="Settings"
                    icon={<Settings size={17} />}
                  />

                  <button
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
              className="rounded-xl border border-violet-300/25 bg-violet-400/10 px-4 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-400/20"
            >
              Login
            </Link>
          )}

          <button
            onClick={() => {
              setMenuOpen(!menuOpen)
              setProfileOpen(false)
            }}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white md:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-white/10 bg-[#171321] px-4 py-3 md:hidden">
          <div className="mx-auto max-w-7xl space-y-1">
            {links.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className={`
                    flex items-center gap-3 rounded-xl px-4 py-3 text-sm
                    ${
                      isActive(item.href)
                        ? 'bg-violet-400/15 text-violet-200'
                        : 'text-white/75 hover:bg-white/5'
                    }
                  `}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              )
            })}

            {session && (
              <>
                <div className="my-2 border-t border-white/10" />

                <Link
                  href="/profile"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/75 hover:bg-white/5"
                >
                  <User size={18} />
                  My Profile
                </Link>

                <Link
                  href="/settings"
                  onClick={closeMenus}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/75 hover:bg-white/5"
                >
                  <Settings size={18} />
                  Settings
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function DropdownLink({
  href,
  label,
  icon,
}: {
  href: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-violet-400/10 hover:text-violet-200"
    >
      {icon}
      {label}
    </Link>
  )
}
