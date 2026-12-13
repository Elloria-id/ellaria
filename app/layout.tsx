
import type { Metadata } from 'next'
import {
  Plus_Jakarta_Sans,
  DM_Serif_Display,
} from 'next/font/google'
import './globals.css'

import { Providers } from '@/components/providers/Providers'
import { Navbar } from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { BottomNav } from '@/components/layout/BottomNav'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
})

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-dm-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ELLARIA — Manga, Manhwa, Manhua & Community',
  description:
    'Discover comics, connect with readers, and build your community on Ellaria.',
  keywords: [
    'manga',
    'manhwa',
    'manhua',
    'novel',
    'comic',
    'community',
    'Ellaria',
  ],
  authors: [{ name: 'Ellaria' }],
  openGraph: {
    title: 'ELLARIA',
    description:
      'Your world of stories and community.',
    url: 'https://ellaria-nine.vercel.app',
    siteName: 'ELLARIA',
    images: [{ url: '/og-image.jpg' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ELLARIA',
    description: 'Your world of stories and community.',
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`
          ${plusJakarta.variable}
          ${dmSerif.variable}
          min-h-screen
          bg-dark-500
          text-white
          antialiased
        `}
        style={{
          fontFamily: 'var(--font-plus-jakarta), sans-serif',
        }}
      >
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar />

            <main
              className="
                flex-1
                pt-[68px]
                pb-[calc(100px+env(safe-area-inset-bottom))]
                md:pb-0
              "
            >
              {children}
            </main>

            <div className="pb-24 md:pb-0">
              <Footer />
            </div>

            <BottomNav />
          </div>
        </Providers>
      </body>
    </html>
  )
}
