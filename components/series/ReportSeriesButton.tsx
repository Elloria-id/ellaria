'use client'

import React, { useCallback, useEffect, useId, useState } from 'react'
import { Flag, Loader2, X } from 'lucide-react'

type ReportSeriesButtonProps = {
  seriesId: string
  seriesTitle: string
}

const REPORT_REASONS = [
  'Plagiarisme',
  'Pelanggaran hak cipta',
  'Konten tidak pantas',
  'Spam atau promosi',
  'Informasi karya menyesatkan',
  'Alasan lainnya',
] as const

type ReportReasonOption = (typeof REPORT_REASONS)[number]

const MIN_REASON_LENGTH = 3
const MAX_REASON_LENGTH = 500

export default function ReportSeriesButton({
  seriesId,
  seriesTitle,
}: ReportSeriesButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedReason, setSelectedReason] =
    useState<ReportReasonOption>('Plagiarisme')
  const [customReason, setCustomReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const titleId = useId()
  const customReasonId = useId()

  const isOtherReason = selectedReason === 'Alasan lainnya'
  const effectiveReason = (
    isOtherReason ? customReason : selectedReason
  ).trim()

  const handleClose = useCallback(() => {
    if (isSubmitting) return
    setIsOpen(false)
    setFeedback(null)
  }, [isSubmitting])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        handleClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSubmitting, handleClose])

  function handleOpen() {
    setFeedback(null)
    setIsOpen(true)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) return

    if (
      effectiveReason.length < MIN_REASON_LENGTH ||
      effectiveReason.length > MAX_REASON_LENGTH
    ) {
      setFeedback({
        type: 'error',
        message: `Alasan laporan harus terdiri dari ${MIN_REASON_LENGTH} hingga ${MAX_REASON_LENGTH} karakter.`,
      })
      return
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      const response = await fetch('/api/series/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          seriesId,
          reason: effectiveReason,
        }),
      })

      let data: { message?: string } | null = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (response.status === 201) {
        setSelectedReason('Plagiarisme')
        setCustomReason('')
        setFeedback({
          type: 'success',
          message:
            data?.message ||
            'Laporan karya berhasil dikirim. Terima kasih atas bantuan Anda.',
        })
        setIsOpen(false)
        return
      }

      if (response.status === 401) {
        setFeedback({
          type: 'error',
          message:
            data?.message || 'Silakan login terlebih dahulu untuk melaporkan karya.',
        })
        return
      }

      if (response.status === 404) {
        setFeedback({
          type: 'error',
          message: data?.message || 'Karya tidak ditemukan.',
        })
        return
      }

      if (response.status === 409) {
        setFeedback({
          type: 'error',
          message:
            data?.message ||
            'Anda sudah memiliki laporan yang masih diproses untuk karya ini.',
        })
        return
      }

      setFeedback({
        type: 'error',
        message:
          data?.message || 'Gagal mengirim laporan. Silakan coba beberapa saat lagi.',
      })
    } catch {
      setFeedback({
        type: 'error',
        message: 'Terjadi kesalahan jaringan saat mengirim laporan.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/75 transition hover:border-[#A78BFA]/40 hover:bg-white/[0.08] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
      >
        <Flag className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
        <span>Laporkan Karya</span>
      </button>

      {feedback && !isOpen && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-2.5 rounded-2xl border px-3.5 py-2.5 text-xs leading-5 ${
            feedback.type === 'success'
              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
              : 'border-red-400/30 bg-red-500/10 text-red-200'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-4"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleClose()
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0b121d] p-5 text-white shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Flag
                    className="h-4 w-4 shrink-0 text-[#A78BFA]"
                    aria-hidden="true"
                  />
                  <h2
                    id={titleId}
                    className="text-base font-bold text-white sm:text-lg"
                  >
                    Laporkan Karya
                  </h2>
                </div>
                <p className="mt-1 truncate text-xs text-white/50 sm:text-sm">
                  {seriesTitle}
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                aria-label="Tutup modal laporan"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <fieldset className="space-y-2" disabled={isSubmitting}>
                <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/60">
                  Pilih Alasan Laporan
                </legend>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {REPORT_REASONS.map((reasonOption) => {
                    const checked = selectedReason === reasonOption
                    return (
                      <label
                        key={reasonOption}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition sm:text-sm ${
                          checked
                            ? 'border-[#A78BFA] bg-[#A78BFA]/15 text-white'
                            : 'border-white/[0.08] bg-[#090f18] text-white/70 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name="reportReason"
                          value={reasonOption}
                          checked={checked}
                          onChange={() => {
                            setSelectedReason(reasonOption)
                            setFeedback(null)
                          }}
                          className="h-4 w-4 accent-[#A78BFA] focus:ring-2 focus:ring-[#A78BFA]"
                        />
                        <span className="leading-snug">{reasonOption}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              {isOtherReason && (
                <div className="space-y-1.5">
                  <label
                    htmlFor={customReasonId}
                    className="block text-xs font-semibold uppercase tracking-wide text-white/60"
                  >
                    Penjelasan Alasan
                  </label>
                  <textarea
                    id={customReasonId}
                    name="customReason"
                    rows={4}
                    maxLength={MAX_REASON_LENGTH}
                    value={customReason}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setCustomReason(event.target.value)
                      setFeedback(null)
                    }}
                    placeholder="Jelaskan detail laporan Anda (minimal 3 karakter, maksimal 500 karakter)..."
                    className="w-full rounded-xl border border-white/10 bg-[#090f18] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 transition focus:border-[#A78BFA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <div className="flex items-center justify-between text-xs text-white/40">
                    <span>Minimal {MIN_REASON_LENGTH} karakter</span>
                    <span>
                      {customReason.length}/{MAX_REASON_LENGTH}
                    </span>
                  </div>
                </div>
              )}

              {feedback && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs leading-5 sm:text-sm ${
                    feedback.type === 'success'
                      ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-red-400/30 bg-red-500/10 text-red-200'
                  }`}
                >
                  {feedback.message}
                </div>
              )}

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="flex h-11 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/75 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] sm:w-auto"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#A78BFA] px-5 text-sm font-semibold text-black transition hover:bg-[#A78BFA]/90 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] sm:w-auto"
                >
                  {isSubmitting && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>{isSubmitting ? 'Mengirim...' : 'Kirim Laporan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
