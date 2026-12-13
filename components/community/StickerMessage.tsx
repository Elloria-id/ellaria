
'use client'

const stickerData: Record<string, { label: string; text: string; style: string }> = {
  hello: { label: 'Halo', text: 'HALO!', style: 'bg-violet-500/20 text-violet-200' },
  thanks: { label: 'Terima kasih', text: 'TERIMA KASIH', style: 'bg-pink-500/20 text-pink-200' },
  sorry: { label: 'Maaf', text: 'MAAF YA', style: 'bg-blue-500/20 text-blue-200' },
  love: { label: 'Suka', text: 'SUKA!', style: 'bg-rose-500/20 text-rose-200' },
  laugh: { label: 'Lucu', text: 'HAHA!', style: 'bg-yellow-500/20 text-yellow-200' },
  wow: { label: 'Terkejut', text: 'WOW!', style: 'bg-cyan-500/20 text-cyan-200' },
  sad: { label: 'Sedih', text: 'HUHU...', style: 'bg-indigo-500/20 text-indigo-200' },
  congrats: { label: 'Selamat', text: 'SELAMAT!', style: 'bg-emerald-500/20 text-emerald-200' },
}

export function getStickerId(content: string): string | null {
  const match = content.match(/^\[sticker:([a-z]+)\]$/)
  return match && stickerData[match[1]] ? match[1] : null
}

export default function StickerMessage({ stickerId }: { stickerId: string }) {
  const sticker = stickerData[stickerId]

  if (!sticker) return null

  return (
    <div
      role="img"
      aria-label={`Sticker ${sticker.label}`}
      className={`flex min-h-24 min-w-32 max-w-48 items-center justify-center rounded-2xl border border-white/10 px-5 py-4 ${sticker.style}`}
    >
      <span className="text-center text-lg font-black tracking-wider">
        {sticker.text}
      </span>
    </div>
  )
}
