
'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Settings2,
} from 'lucide-react'

type SeriesForm = {
  title: string
  alternativeTitle: string
  description: string
  author: string
  artist: string
  type: string
  status: string
}

const initialForm: SeriesForm = {
  title: '',
  alternativeTitle: '',
  description: '',
  author: '',
  artist: '',
  type: 'MANGA',
  status: 'ONGOING',
}

const fieldClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-[#192838] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-sky-200/50'

export default function SeriesSettingsPage() {
  const params = useParams()
  const seriesId = String(params.seriesId ?? '')

  const [form, setForm] = useState<SeriesForm>(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function loadSeries() {
      try {
        const response = await fetch(
          `/api/creator/series/${encodeURIComponent(seriesId)}`,
          { cache: 'no-store' }
        )

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Gagal memuat informasi series.')
        }

        if (!active) return

        const item = result.data

        setForm({
          title: item.title ?? '',
          alternativeTitle: item.alternativeTitle ?? '',
          description: item.description ?? '',
          author: item.author ?? '',
          artist: item.artist ?? '',
          type: item.type ?? 'MANGA',
          status: item.status ?? 'ONGOING',
        })
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal memuat informasi series.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    if (seriesId) void loadSeries()
    else setLoading(false)

    return () => {
      active = false
    }
  }, [seriesId])

  function update<K extends keyof SeriesForm>(
    key: K,
    value: SeriesForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.title.trim()) {
      setError('Judul series wajib diisi.')
      return
    }

    setSaving(true)

    try {
      const response = await fetch(
        `/api/creator/series/${encodeURIComponent(seriesId)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: form.title.trim(),
            alternativeTitle: form.alternativeTitle.trim() || null,
            description: form.description.trim() || null,
            author: form.author.trim() || null,
            artist: form.artist.trim() || null,
            type: form.type,
            status: form.status,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal menyimpan informasi series.'
        )
      }

      setSuccess(result.message || 'Informasi series berhasil diperbarui.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan informasi series.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#192838] text-white">
        <Loader2 size={28} className="animate-spin text-sky-200" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#192838] px-4 pb-28 pt-6 text-white md:pb-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/create/${seriesId}`}
          className="mb-6 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-sky-200"
        >
          <ArrowLeft size={17} />
          Kembali ke Series
        </Link>

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#101d2b]/90 shadow-xl shadow-black/10">
          <div className="border-b border-white/10 bg-gradient-to-br from-sky-200/[0.10] to-transparent p-5 sm:p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-200/20 bg-sky-200/10 text-sky-200">
              <Settings2 size={23} />
            </div>

            <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-sky-200/60">
              ELLARIA CREATOR STUDIO
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Pengaturan Series
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-white/45">
              Atur informasi utama series agar pembaca dapat mengenal karya
              kamu dengan lebih mudah.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-300/20 bg-red-400/10 p-4 text-sm text-red-100">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-300/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={saveSettings} className="space-y-5">
              <div>
                <label className="text-sm font-medium text-white/75">
                  Judul Series
                </label>
                <input
                  required
                  maxLength={160}
                  value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  placeholder="Masukkan judul series"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/75">
                  Judul Alternatif
                </label>
                <input
                  maxLength={200}
                  value={form.alternativeTitle}
                  onChange={(event) =>
                    update('alternativeTitle', event.target.value)
                  }
                  placeholder="Judul lain atau judul asli"
                  className={fieldClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label className="text-sm font-medium text-white/75">
                    Sinopsis
                  </label>
                  <span className="text-xs text-white/30">
                    {form.description.length}/10000
                  </span>
                </div>
                <textarea
                  rows={6}
                  maxLength={10000}
                  value={form.description}
                  onChange={(event) =>
                    update('description', event.target.value)
                  }
                  placeholder="Ceritakan isi series..."
                  className={`${fieldClass} resize-y leading-6`}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-white/75">
                    Author
                  </label>
                  <input
                    maxLength={120}
                    value={form.author}
                    onChange={(event) => update('author', event.target.value)}
                    placeholder="Nama author"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-white/75">
                    Artist
                  </label>
                  <input
                    maxLength={120}
                    value={form.artist}
                    onChange={(event) => update('artist', event.target.value)}
                    placeholder="Nama artist"
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-white/75">
                    Tipe Series
                  </label>
                  <select
                    value={form.type}
                    onChange={(event) => update('type', event.target.value)}
                    className={fieldClass}
                  >
                    <option value="MANGA">Manga</option>
                    <option value="MANHWA">Manhwa</option>
                    <option value="MANHUA">Manhua</option>
                    <option value="NOVEL">Novel</option>
                    <option value="ONE_SHOT">One Shot</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-white/75">
                    Status Cerita
                  </label>
                  <select
                    value={form.status}
                    onChange={(event) => update('status', event.target.value)}
                    className={fieldClass}
                  >
                    <option value="ONGOING">Ongoing</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="HIATUS">Hiatus</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-sky-200/10 bg-sky-200/[0.05] p-4">
                <p className="text-xs leading-5 text-white/50">
                  Pengaturan ini hanya memperbarui informasi series. Cover,
                  genre, daftar chapter, dan status publikasi tidak diubah.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-200 px-5 py-3.5 text-sm font-bold text-[#102033] transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? 'Menyimpan...' : 'Simpan Informasi Series'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
    
