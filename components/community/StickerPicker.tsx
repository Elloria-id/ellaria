
'use client'

type Sticker = {
  id: string
  label: string
  text: string
  style: string
}

const stickers: Sticker[] = [
  { id: 'hello', label: 'Halo', text: 'HALO!', style: 'bg-violet-500/20 text-violet-200' },
  { id: 'thanks', label: 'Terima kasih', text: 'TERIMA KASIH', style: 'bg-pink-500/20 text-pink-200' },
  { id: 'sorry', label: 'Maaf', text: 'MAAF YA', style: 'bg-blue-500/20 text-blue-200' },
  { id: 'love', label: 'Suka', text: 'SUKA!', style: 'bg-rose-500/20 text-rose-200' },
  { id: 'laugh', label: 'Lucu', text: 'HAHA!', style: 'bg-yellow-500/20 text-yellow-200' },
  { id: 'wow', label: 'Terkejut', text: 'WOW!', style: 'bg-cyan-500/20 text-cyan-200' },
  { id: 'sad', label: 'Sedih', text: 'HUHU...', style: 'bg-indigo-500/20 text-indigo-200' },
  { id: 'congrats', label: 'Selamat', text: 'SELAMAT!', style: 'bg-emerald-500/20 text-emerald-200' },
]

type Props = {
  onSelect: (stickerId: string) => void
  disabled?: boolean
}

export default function StickerPicker({ onSelect, disabled = false }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2 rounded-2xl border border-white/10 bg-[#171326] p-3">
      {stickers.map(sticker => (
        <button
          key={sticker.id}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(sticker.id)}
          className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] p-2 transition hover:border-violet-300/30 hover:bg-white/[0.07] disabled:opacity-40"
          aria-label={`Kirim sticker ${sticker.label}`}
        >
          <span className={`flex min-h-11 w-full items-center justify-center rounded-lg px-1 text-center text-[10px] font-black tracking-wide ${sticker.style}`}>
            {sticker.text}
          </span>
          <span className="text-[10px] text-white/50">{sticker.label}</span>
        </button>
      ))}
    </div>
  )
}
