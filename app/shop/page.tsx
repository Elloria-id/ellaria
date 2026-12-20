
import Link from 'next/link'

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-[#05070a] px-4 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">
            Ellaria Shop
          </h1>

          <p className="mt-2 text-sm text-white/50">
            Gunakan Coin untuk membeli chapter, VIP, dan item Ellaria.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#0b1016] p-6">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#A78BFA]/10 text-[#A78BFA]">
              Coin
            </div>

            <h2 className="text-xl font-semibold">
              Ellaria Coin
            </h2>

            <p className="mt-2 text-sm text-white/50">
              Beli Coin untuk membuka chapter premium dan fitur lainnya.
            </p>

            <Link
              href="/coins"
              className="mt-6 block w-full rounded-xl bg-[#A78BFA] px-4 py-3 text-center font-semibold text-black transition hover:opacity-90"
            >
              Beli Coin
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b1016] p-6">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#A78BFA]/10 text-[#A78BFA]">
              VIP
            </div>

            <h2 className="text-xl font-semibold">
              VIP
            </h2>

            <p className="mt-2 text-sm text-white/50">
              Dapatkan akses dan keuntungan khusus untuk member VIP.
            </p>

            <Link
              href="/vip"
              className="mt-6 block w-full rounded-xl border border-[#A78BFA]/40 px-4 py-3 text-center font-semibold text-[#A78BFA] transition hover:bg-[#A78BFA]/10"
            >
              Lihat VIP
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b1016] p-6">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#A78BFA]/10 text-[#A78BFA]">
              Item
            </div>

            <h2 className="text-xl font-semibold">
              Item
            </h2>

            <p className="mt-2 text-sm text-white/50">
              Avatar frame, title, badge, dan item lainnya.
            </p>

            <button
              type="button"
              disabled
              className="mt-6 w-full cursor-not-allowed rounded-xl border border-white/10 px-4 py-3 font-semibold text-white/40"
            >
              Segera Hadir
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0b1016] p-6">
          <h2 className="text-lg font-semibold">
            Tentang Ellaria Shop
          </h2>

          <p className="mt-2 text-sm leading-6 text-white/50">
            Pembelian Coin dan VIP tersedia melalui halaman masing-masing.
            Fitur item kosmetik akan tersedia setelah sistem Shop selesai
            dikembangkan.
          </p>
        </div>
      </div>
    </main>
  )
}
    
