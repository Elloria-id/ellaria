'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Save,
  Type,
  Pencil,
  AlertCircle,
} from 'lucide-react'

type Props = {
  seriesId: string
  chapterId: string
  chapterNumber: number
  title?: string | null
  isPublished: boolean
}

export default function NovelChapterEditor({
  seriesId,
  chapterId,
  chapterNumber,
  title,
  isPublished,
}: Props) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [savedContent, setSavedContent] = useState('')

  const wordCount = useMemo(() => {
    const trimmed = content.trim()
    return trimmed ? trimmed.split(/\s+/u).length : 0
  }, [content])

  const characterCount = content.length
  const isDirty = content !== savedContent

  useEffect(() => {
    const controller = new AbortController()

    async function loadContent() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `/api/creator/chapters/${encodeURIComponent(chapterId)}/content`,
          {
            cache: 'no-store',
            signal: controller.signal,
          }
        )

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Gagal memuat isi Novel.'
          )
        }

        const saved = String(result.data?.content ?? '')
        setContent(saved)
        setSavedContent(saved)
      } catch (cause) {
        if (
          cause instanceof Error &&
          cause.name === 'AbortError'
        ) {
          return
        }

        setError(
          cause instanceof Error
            ? cause.message
            : 'Gagal memuat isi Novel.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    if (chapterId) void loadContent()

    return () => controller.abort()
  }, [chapterId])

  async function saveContent() {
    if (saving || !isDirty) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `/api/creator/chapters/${encodeURIComponent(chapterId)}/content`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ content }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal menyimpan isi Novel.'
        )
      }

      setSavedContent(content)
      setSuccess('Perubahan berhasil disimpan.')
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Gagal menyimpan isi Novel.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#101d2b] text-white">
        <Loader2
          size={26}
          className="animate-spin text-sky-200"
        />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#101d2b] px-3 pb-28 pt-5 text-white sm:px-5 md:pb-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/create/${seriesId}`}
          className="mb-5 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-sky-200"
        >
          <ArrowLeft size={17} />
          Kembali ke Series
        </Link>

        <header className="mb-6 overflow-hidden rounded-3xl border border-sky-100/10 bg-[#192838] p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/20 bg-sky-200/10 px-3 py-1 text-xs font-medium text-sky-100">
              <BookOpen size={13} />
              Novel Studio
            </span>

            <span
              className={`rounded-full px-3 py-1 text-xs ${
                isPublished
                  ? 'bg-emerald-300/10 text-emerald-200'
                  : 'bg-amber-300/10 text-amber-200'
              }`}
            >
              {isPublished ? 'Published' : 'Draft'}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
            Chapter {chapterNumber}
          </h1>

          <p className="mt-1 text-sm text-white/50">
            {title || 'Tanpa judul'}
          </p>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/45">
            Tulis isi cerita di sini. Perubahan hanya tersimpan
            setelah kamu menekan tombol Simpan.
          </p>
        </header>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-300/20 bg-red-300/[0.07] p-3 text-sm text-red-100">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.07] p-3 text-sm text-emerald-100">
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <section className="overflow-hidden rounded-3xl border border-sky-100/10 bg-[#192838]/90 shadow-xl shadow-black/10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
              {preview ? (
                <Eye size={17} className="text-sky-200" />
              ) : (
                <Pencil size={17} className="text-sky-200" />
              )}
              {preview ? 'Pratinjau cerita' : 'Editor cerita'}
            </div>

            <button
              type="button"
              onClick={() => setPreview((value) => !value)}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-100/15 bg-sky-100/[0.06] px-3 py-2 text-xs font-medium text-sky-100 transition hover:bg-sky-100/[0.12]"
            >
              {preview ? (
                <Pencil size={14} />
              ) : (
                <Eye size={14} />
              )}
              {preview ? 'Kembali Edit' : 'Pratinjau'}
            </button>
          </div>

          {preview ? (
            <article className="min-h-[420px] px-5 py-8 sm:px-10 sm:py-10">
              <div className="mx-auto max-w-2xl">
                <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-sky-200/50">
                  ELLARIA
                </p>

                <h2 className="mb-8 text-center font-serif text-2xl font-semibold text-white">
                  {title || `Chapter ${chapterNumber}`}
                </h2>

                {content.trim() ? (
                  content.split(/\n{2,}/).map((paragraph, index) => (
                    <p
                      key={index}
                      className="mb-6 whitespace-pre-wrap font-serif text-[17px] leading-8 text-white/80"
                    >
                      {paragraph.trim()}
                    </p>
                  ))
                ) : (
                  <p className="text-center text-sm text-white/35">
                    Belum ada isi cerita.
                  </p>
                )}
              </div>
            </article>
          ) : (
            <div className="p-3 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#101d2b]/70 px-3 py-2">
                <span className="inline-flex items-center gap-2 text-xs text-white/45">
                  <Type size={15} />
                  Editor teks
                </span>
                <span className="text-[11px] tabular-nums text-white/40">
                  {wordCount.toLocaleString('id-ID')} kata
                </span>
              </div>

              <textarea
                value={content}
                onChange={(event) => {
                  setContent(event.target.value)
                  setSuccess('')
                }}
                maxLength={300000}
                spellCheck
                placeholder="Mulai tulis cerita Novel di sini..."
                className="min-h-[420px] w-full resize-y rounded-2xl border border-sky-100/10 bg-[#101d2b] px-4 py-5 font-serif text-base leading-8 text-white/90 outline-none transition placeholder:font-sans placeholder:text-sm placeholder:text-white/25 focus:border-sky-200/35 sm:min-h-[560px] sm:px-6"
              />
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-white/[0.08] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-white/40">
              <span className="inline-flex items-center gap-1.5">
                <FileText size={13} />
                {wordCount.toLocaleString('id-ID')} kata
              </span>
              <span>
                {characterCount.toLocaleString('id-ID')} karakter
              </span>
              <span
                className={
                  isDirty ? 'text-amber-200/80' : 'text-emerald-200/70'
                }
              >
                {isDirty ? 'Belum disimpan' : 'Tersimpan'}
              </span>
            </div>

            <button
              type="button"
              onClick={saveContent}
              disabled={saving || !isDirty}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-200 px-5 py-3 text-sm font-bold text-[#101d2b] transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? 'Menyimpan...' : 'Simpan Novel'}
            </button>
          </div>
        </section>

        <p className="mt-4 text-center text-[11px] leading-5 text-white/30">
          Simpan secara berkala agar perubahan tulisan tidak hilang.
          Batas isi chapter adalah 300.000 karakter.
        </p>
      </div>
    </main>
  )
}
