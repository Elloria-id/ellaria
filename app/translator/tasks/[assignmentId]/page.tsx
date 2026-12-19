'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  Loader2,
  Save,
  Send,
  Languages,
  AlertCircle,
} from 'lucide-react'

type Assignment = {
  id: string
  sourceLanguage: string
  targetLanguage: string
  sourceSnapshot: string
  translatedContent: string
  status: string
  chapter: {
    id: string
    chapterNumber: number
    title: string | null
    series: {
      title: string
      slug: string
    }
  }
}

export default function TranslationEditorPage() {
  const params = useParams()
  const assignmentId = String(params.assignmentId ?? '')

  const [task, setTask] = useState<Assignment | null>(null)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadTask = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `/api/translator/tasks/${encodeURIComponent(assignmentId)}`,
        { cache: 'no-store' }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal memuat tugas.'
        )
      }

      setTask(result.data)
      setContent(result.data.translatedContent ?? '')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat tugas.'
      )
    } finally {
      setLoading(false)
    }
  }, [assignmentId])

  useEffect(() => {
    void loadTask()
  }, [loadTask])

  async function saveTranslation(submit: boolean) {
    if (submit && !content.trim()) {
      setError('Isi terjemahan sebelum mengirim tugas.')
      return
    }

    setError('')
    setMessage('')

    if (submit) {
      setSubmitting(true)
    } else {
      setSaving(true)
    }

    try {
      const response = await fetch(
        `/api/translator/tasks/${encodeURIComponent(assignmentId)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            translatedContent: content,
            submit,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal menyimpan terjemahan.'
        )
      }

      setTask((current) =>
        current
          ? {
              ...current,
              translatedContent: content,
              status: result.data.status,
            }
          : current
      )

      setMessage(result.message)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan terjemahan.'
      )
    } finally {
      setSaving(false)
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#192838] text-white">
        <Loader2
          className="animate-spin text-sky-200"
          size={28}
        />
      </main>
    )
  }

  if (!task) {
    return (
      <main className="min-h-screen bg-[#192838] px-4 py-12 text-white">
        <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-[#101d2b] p-6 text-center">
          <AlertCircle
            className="mx-auto mb-3 text-red-200"
            size={30}
          />
          <h1 className="text-xl font-bold">
            Tugas tidak tersedia
          </h1>
          <p className="mt-2 text-sm text-white/45">
            {error}
          </p>
          <Link
            href="/translator"
            className="mt-5 inline-flex rounded-xl bg-sky-200 px-4 py-3 font-semibold text-[#102033]"
          >
            Kembali ke Translator Studio
          </Link>
        </div>
      </main>
    )
  }

  const wordCount = content.trim()
    ? content.trim().split(/\s+/u).length
    : 0

  return (
    <main className="min-h-screen bg-[#192838] px-4 pb-24 pt-6 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/translator"
          className="mb-6 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-sky-200"
        >
          <ArrowLeft size={17} />
          Translator Studio
        </Link>

        <header className="mb-6 rounded-2xl border border-white/10 bg-[#101d2b] p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200">
            <Languages size={15} />
            {task.sourceLanguage} → {task.targetLanguage}
          </div>

          <h1 className="mt-3 text-2xl font-bold">
            {task.chapter.series.title}
          </h1>

          <p className="mt-2 text-sm text-white/45">
            Chapter {task.chapter.chapterNumber}
            {task.chapter.title
              ? ` · ${task.chapter.title}`
              : ''}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/40">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1.5">
              <BookOpen size={13} />
              Novel
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1.5">
              <Clock3 size={13} />
              {task.status === 'SUBMITTED'
                ? 'Sudah dikirim'
                : task.status === 'IN_PROGRESS'
                  ? 'Sedang dikerjakan'
                  : 'Tugas baru'}
            </span>
          </div>
        </header>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-300/20 bg-red-400/10 p-4 text-sm text-red-100">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
            <CheckCircle2 size={17} />
            {message}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101d2b]">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold">
                Naskah Asli
              </h2>
              <p className="mt-1 text-xs text-white/40">
                {task.sourceLanguage} · Hanya untuk referensi
              </p>
            </div>

            <div className="max-h-[65vh] overflow-y-auto whitespace-pre-wrap px-5 py-5 text-sm leading-7 text-white/70">
              {task.sourceSnapshot}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-sky-200/15 bg-[#101d2b]">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="font-semibold">
                Hasil Terjemahan
              </h2>
              <p className="mt-1 text-xs text-white/40">
                {task.targetLanguage} · Draft tersimpan terpisah
              </p>
            </div>

            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={300000}
              placeholder="Mulai tulis hasil terjemahan di sini..."
              spellCheck
              className="min-h-[55vh] w-full resize-y bg-transparent px-5 py-5 text-sm leading-7 text-white outline-none placeholder:text-white/25"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
              <span className="text-xs text-white/40">
                {wordCount.toLocaleString('id-ID')} kata ·{' '}
                {content.length.toLocaleString('id-ID')} karakter
              </span>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => saveTranslation(false)}
                  disabled={saving || submitting}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-white/75 transition hover:bg-white/5 disabled:opacity-40"
                >
                  {saving ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}
                  Simpan Draft
                </button>

                <button
                  type="button"
                  onClick={() => saveTranslation(true)}
                  disabled={saving || submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-200 px-4 py-3 text-sm font-semibold text-[#102033] transition hover:bg-sky-100 disabled:opacity-40"
                >
                  {submitting ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Send size={16} />
                  )}
                  Kirim Terjemahan
                </button>
              </div>
            </div>
          </section>
        </div>

        <p className="mt-5 text-xs leading-5 text-white/35">
          Hasil terjemahan disimpan terpisah dari naskah asli.
          Mengirim terjemahan belum otomatis menerbitkannya.
        </p>
      </div>
    </main>
  )
}
