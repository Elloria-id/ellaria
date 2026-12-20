
'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ImagePlus, Loader2, Upload, X } from 'lucide-react'

export default function CreateStoryPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [visibility, setVisibility] = useState('PUBLIC')
  const [allowSave, setAllowSave] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  function chooseFile(selected?: File) {
    if (!selected) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Gunakan gambar JPG, PNG, atau WEBP.')
      return
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 5 MB.')
      return
    }
    setError('')
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  async function publish() {
    if (!file || uploading) return
    setUploading(true)
    setError('')

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const result = String(reader.result || '')
          resolve(result)
        }
        reader.onerror = () => reject(new Error('Gagal membaca gambar.'))
        reader.readAsDataURL(file)
      })

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file: base64,
          fileName: file.name,
          mimeType: file.type,
          folder: 'posts',
        }),
      })
      const uploadData = await uploadResponse.json()
      if (!uploadResponse.ok || !uploadData.success || !uploadData.data?.url) {
        throw new Error(uploadData.message || 'Upload gambar gagal.')
      }

      const response = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaUrl: uploadData.data.url,
          mediaType: 'IMAGE',
          caption: caption.trim() || null,
          visibility,
          allowSave,
        }),
      })
      const data = await response.json()
      if (response.status === 401) {
        router.replace('/login')
        return
      }
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Gagal menerbitkan Story.')
      }
      router.push('/discover/stories')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Terjadi kesalahan.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#192838] px-4 pb-28 pt-20 text-white sm:px-6">
      <div className="mx-auto max-w-xl">
        <Link href="/discover/stories" className="mb-5 inline-flex items-center gap-2 text-xs text-[#A8C9EE]/70">
          <ArrowLeft size={15} /> Kembali ke Stories
        </Link>

        <div className="rounded-2xl border border-[#A8C9EE]/15 bg-[#22364B]/90 p-4 shadow-xl shadow-black/10 sm:p-6">
          <h1 className="text-xl font-bold">Buat Story</h1>
          <p className="mt-1 text-xs text-white/45">Bagikan momen yang akan tayang selama 24 jam.</p>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-5 flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#A8C9EE]/25 bg-[#192838] text-[#A8C9EE]"
          >
            {preview ? (
              <div className="relative h-full w-full">
                <img src={preview} alt="Pratinjau Story" className="h-full w-full object-contain" />
                <span className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white">
                  <X size={16} />
                </span>
              </div>
            ) : (
              <>
                <ImagePlus size={34} />
                <span className="mt-3 text-sm font-semibold">Pilih gambar</span>
                <span className="mt-1 text-xs text-white/40">JPG, PNG, WEBP · Maksimal 5 MB</span>
              </>
            )}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={event => chooseFile(event.target.files?.[0])}
          />

          {preview && (
            <button
              type="button"
              onClick={() => {
                setFile(null)
                setPreview('')
                if (inputRef.current) inputRef.current.value = ''
              }}
              className="mt-2 text-xs text-red-200"
            >
              Hapus gambar
            </button>
          )}

          <label className="mt-5 block text-xs font-medium text-white/70">Caption</label>
          <textarea
            value={caption}
            onChange={event => setCaption(event.target.value.slice(0, 500))}
            rows={3}
            placeholder="Tulis sesuatu tentang Story ini..."
            className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-[#192838] p-3 text-sm outline-none placeholder:text-white/30 focus:border-[#A8C9EE]/50"
          />
          <p className="mt-1 text-right text-[10px] text-white/35">{caption.length}/500</p>

          <label className="mt-4 block text-xs font-medium text-white/70">Siapa yang dapat melihat?</label>
          <select
            value={visibility}
            onChange={event => setVisibility(event.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#192838] px-3 text-sm text-white outline-none"
          >
            <option value="PUBLIC">Publik</option>
            <option value="FOLLOWERS">Pengikut</option>
            <option value="PRIVATE">Pribadi</option>
          </select>

          <label className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-[#192838]/70 p-3">
            <input type="checkbox" checked={allowSave} onChange={event => setAllowSave(event.target.checked)} className="h-4 w-4 accent-sky-300" />
            <span>
              <span className="block text-xs font-medium">Izinkan Story disimpan</span>
              <span className="mt-1 block text-[10px] text-white/40">Pengguna yang memiliki akses dapat menyimpannya.</span>
            </span>
          </label>

          {error && <p className="mt-4 rounded-xl border border-red-300/20 bg-red-300/[0.06] p-3 text-xs text-red-200">{error}</p>}

          <button
            type="button"
            onClick={publish}
            disabled={!file || uploading}
            className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#A8C9EE] text-sm font-semibold text-[#192838] transition hover:bg-[#C2D9F2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {uploading ? <Loader2 size={17} className="animate-spin" /> : <Upload size={17} />}
            {uploading ? 'Mengunggah Story...' : 'Terbitkan Story'}
          </button>
        </div>
      </div>
    </main>
  )
}
    
