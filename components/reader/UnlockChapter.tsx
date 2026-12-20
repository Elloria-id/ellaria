
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Lock, Coins, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

type Props = {
  chapterId: string
  coinPrice: number
}

export default function UnlockChapter({
  chapterId,
  coinPrice,
}: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [needsLogin, setNeedsLogin] = useState(false)
  const [success, setSuccess] = useState(false)

  async function unlock() {
    setLoading(true)
    setError('')
    setNeedsLogin(false)

    try {
      const response = await fetch('/api/chapters/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chapterId }),
      })

      const result = await response.json()

      if (response.status === 401) {
        setNeedsLogin(true)
        throw new Error('Masuk ke akun Ellaria untuk membuka chapter.')
      }

      if (response.status === 402) {
        throw new Error('Coin kamu tidak cukup. Isi saldo Coin terlebih dahulu.')
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal membuka chapter.')
      }

      setSuccess(true)
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Terjadi kesalahan.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#101d2b] px-5 py-12 text-white">
      <section className="w-full max-w-md rounded-3xl border border-sky-100/10 bg-white/[0.04] p-7 backdrop-blur-xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-100/10 bg-sky-200/10 text-sky-200">
          <Lock size={30} />
        </div>

        <h1 className="mt-5 text-xl font-bold">
          Chapter Premium
        </h1>

        <p className="mt-2 text-sm leading-6 text-white/50">
          Buka chapter ini menggunakan Coin untuk melanjutkan membaca.
        </p>

        <div className="my-6 flex items-center justify-center gap-2 rounded-xl border border-sky-100/15 bg-sky-100/[0.06] px-4 py-4">
          <Coins className="text-[#BAE6FD]" size={21} />
          <span className="text-lg font-bold text-[#BAE6FD]">
            {coinPrice} Coin
          </span>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-300/20 bg-red-400/10 p-3 text-left text-sm text-red-200">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-center justify-center gap-2 text-sm text-emerald-200">
            <CheckCircle2 size={17} />
            Chapter berhasil dibuka.
          </div>
        )}

        {needsLogin ? (
          <Link
            href="/login"
            className="block w-full rounded-xl bg-[#BAE6FD] px-4 py-3 font-semibold text-black"
          >
            Masuk ke Ellaria
          </Link>
        ) : (
          <button
            type="button"
            onClick={unlock}
            disabled={loading || success}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#BAE6FD] px-4 py-3 font-semibold text-black transition hover:bg-sky-100 disabled:opacity-50"
          >
            {loading && <Loader2 size={17} className="animate-spin" />}
            {loading ? 'Memproses...' : 'Buka dengan Coin'}
          </button>
        )}

        <Link
          href="/coins"
          className="mt-4 block text-sm text-white/45 transition hover:text-[#BAE6FD]"
        >
          Lihat saldo dan isi Coin
        </Link>
      </section>
    </main>
  )
}
    
