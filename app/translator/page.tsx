'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Languages,
  BookOpen,
  Clock3,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'

type Task = {
  id: string
  sourceLanguage: string
  targetLanguage: string
  status: string
  updatedAt: string
  chapter: {
    id: string
    chapterNumber: number
    title: string | null
    series: {
      id: string
      title: string
      cover: string | null
      slug: string
    }
  }
}

export default function TranslatorDashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/translator/tasks', {
        cache: 'no-store',
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal memuat tugas.'
        )
      }

      setTasks(result.data ?? [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTasks()
  }, [loadTasks])

  const assigned = tasks.filter(
    (task) => task.status === 'ASSIGNED'
  ).length

  const progress = tasks.filter(
    (task) => task.status === 'IN_PROGRESS'
  ).length

  const submitted = tasks.filter(
    (task) => task.status === 'SUBMITTED'
  ).length

  function statusLabel(status: string) {
    if (status === 'SUBMITTED') return 'Terkirim'
    if (status === 'IN_PROGRESS') return 'Dikerjakan'
    return 'Tugas baru'
  }

  return (
    <main className="min-h-screen bg-[#192838] px-4 pb-24 pt-7 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="relative overflow-hidden rounded-3xl border border-sky-200/10 bg-gradient-to-br from-[#263e54] to-[#101d2b] p-6 sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-sky-200/10 blur-3xl" />

          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-200/20 bg-sky-200/10 text-sky-200">
              <Languages size={24} />
            </div>

            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-sky-200/70">
              Ellaria Workspace
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Translator Studio
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/55">
              Kelola tugas penerjemahan, lanjutkan draft,
              dan kirim hasil terjemahan kepada Creator.
            </p>

            <button
              type="button"
              onClick={loadTasks}
              disabled={loading}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh tugas
            </button>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#101d2b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/50">
                Tugas baru
              </span>
              <Clock3 className="text-sky-200" size={19} />
            </div>
            <p className="mt-3 text-3xl font-bold">{assigned}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101d2b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/50">
                Sedang dikerjakan
              </span>
              <BookOpen className="text-sky-200" size={19} />
            </div>
            <p className="mt-3 text-3xl font-bold">{progress}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101d2b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/50">
                Terkirim
              </span>
              <CheckCircle2
                className="text-emerald-200"
                size={19}
              />
            </div>
            <p className="mt-3 text-3xl font-bold">{submitted}</p>
          </div>
        </section>

        <section className="mt-9">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Daftar Tugas
              </h2>
              <p className="mt-1 text-sm text-white/40">
                Chapter yang diberikan Creator kepadamu.
              </p>
            </div>

            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/55">
              {tasks.length} tugas
            </span>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-red-300/20 bg-red-400/10 p-4 text-sm text-red-100">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center rounded-2xl border border-white/10 bg-[#101d2b] py-16">
              <Loader2
                className="animate-spin text-sky-200"
                size={28}
              />
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-16 text-center">
              <Languages
                className="mx-auto mb-4 text-white/25"
                size={38}
              />

              <h3 className="font-semibold">
                Belum ada tugas terjemahan
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/40">
                Tugas baru akan muncul di sini ketika Creator
                memberikan chapter kepadamu.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {tasks.map((task) => (
                <article
                  key={task.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#101d2b] transition hover:border-sky-200/20"
                >
                  <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#25394b]">
                      {task.chapter.series.cover ? (
                        <img
                          src={task.chapter.series.cover}
                          alt={task.chapter.series.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-white/25">
                          <BookOpen size={25} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-sky-200/15 bg-sky-200/10 px-2.5 py-1 text-[11px] text-sky-200">
                          {statusLabel(task.status)}
                        </span>

                        <span className="text-xs text-white/35">
                          {task.sourceLanguage} → {task.targetLanguage}
                        </span>
                      </div>

                      <h3 className="mt-3 truncate font-semibold">
                        {task.chapter.series.title}
                      </h3>

                      <p className="mt-1 text-sm text-white/45">
                        Chapter {task.chapter.chapterNumber}
                        {task.chapter.title
                          ? ` · ${task.chapter.title}`
                          : ''}
                      </p>

                      <p className="mt-2 text-xs text-white/30">
                        Diperbarui{' '}
                        {new Date(task.updatedAt).toLocaleDateString(
                          'id-ID',
                          {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </p>
                    </div>

                    <Link
                      href={`/translator/tasks/${task.id}`}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-200 px-4 py-3 text-sm font-semibold text-[#102033] transition hover:bg-sky-100"
                    >
                      Buka tugas
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
