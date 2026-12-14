
'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import {
  ArrowLeft,
  Save,
  User,
  Image as ImageIcon,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Upload,
  X,
} from 'lucide-react'

type ProfileData = {
  username: string
  avatar: string | null
  bio: string | null
}

export default function EditProfilePage() {
  const router = useRouter()
  const { data: session, status, update } = useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    username: '',
    avatar: '',
    bio: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [storyArchiveEnabled, setStoryArchiveEnabled] = useState(true)
  const [savingArchive, setSavingArchive] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
      return
    }

    if (status !== 'authenticated') return

    const username = session.user?.username

    if (!username) {
      setError('Data akun tidak ditemukan.')
      setLoading(false)
      return
    }

    let active = true

    async function loadProfile() {
      try {
        const response = await fetch(
          `/api/profile/${encodeURIComponent(username!)}`,
          { cache: 'no-store' }
        )

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Gagal mengambil data profil.'
          )
        }

        if (!active) return

        const profile: ProfileData = result.data

        setForm({
          username: profile.username || '',
          avatar: profile.avatar || '',
          bio: profile.bio || '',
        })

        try {
          const archiveResponse = await fetch(
            '/api/users/story-archive',
            { cache: 'no-store' }
          )

          const archiveResult = await archiveResponse.json()

          if (
            active &&
            archiveResponse.ok &&
            archiveResult.success
          ) {
            setStoryArchiveEnabled(
              archiveResult.enabled === true
            )
          }
        } catch {
          // Pengaturan arsip tetap menggunakan nilai default.
        }
      } catch (err) {
        if (!active) return

        setError(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [status, session, router])

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    setMessage('')
    setError('')
  }

  async function handleAvatarSelect(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    event.target.value = ''

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Gunakan gambar JPEG, PNG, atau WebP.')
      return
    }

    if (file.size > 3 * 1024 * 1024) {
      setError('Ukuran foto profil maksimal 3 MB.')
      return
    }

    setUploadingAvatar(true)
    setError('')
    setMessage('')

    try {
      const fileData = await new Promise<string>(
        (resolve, reject) => {
          const reader = new FileReader()

          reader.onload = () => {
            if (typeof reader.result === 'string') {
              resolve(reader.result)
            } else {
              reject(new Error('Gagal membaca gambar.'))
            }
          }

          reader.onerror = () => {
            reject(new Error('Gagal membaca gambar.'))
          }

          reader.readAsDataURL(file)
        }
      )

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          file: fileData,
          fileName: file.name,
          mimeType: file.type,
          folder: 'avatars',
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(
          result.message || 'Gagal mengunggah foto profil.'
        )
      }

      setForm((current) => ({
        ...current,
        avatar: result.data.url,
      }))

      setMessage('Foto profil berhasil diunggah.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat mengunggah foto.'
      )
    } finally {
      setUploadingAvatar(false)
    }
  }

  function removeAvatar() {
    setForm((current) => ({
      ...current,
      avatar: '',
    }))

    setMessage('')
    setError('')
  }

  async function handleArchiveToggle() {
    const nextValue = !storyArchiveEnabled

    setSavingArchive(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch('/api/users/update', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          storyArchiveEnabled: nextValue,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal memperbarui pengaturan arsip.'
        )
      }

      setStoryArchiveEnabled(nextValue)

      setMessage(
        nextValue
          ? 'Arsip Story berhasil diaktifkan.'
          : 'Arsip Story berhasil dinonaktifkan.'
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan.'
      )
    } finally {
      setSavingArchive(false)
    }
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch('/api/users/update', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: form.username.trim(),
          avatar: form.avatar.trim() || null,
          bio: form.bio.trim() || null,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal memperbarui profil.'
        )
      }

      await update()

      setMessage('Profil berhasil diperbarui.')

      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyimpan.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#05070a] text-white">
        <div className="flex items-center gap-3 text-sm text-white/50">
          <Loader2 className="h-5 w-5 animate-spin text-[#A78BFA]" />
          Memuat profil...
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#05070a] px-4 pb-12 pt-8 text-white">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/profile"
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60 transition hover:border-[#A78BFA]/30 hover:text-[#A78BFA]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Profil
        </Link>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b1016]">
          <div className="border-b border-white/10 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A78BFA]/10 text-[#A78BFA]">
                <User className="h-5 w-5" />
              </div>

              <div>
                <h1 className="text-xl font-bold">
                  Edit Profil
                </h1>
                <p className="mt-1 text-xs text-white/40">
                  Perbarui informasi akun Ellaria kamu.
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 p-5 sm:p-7"
          >
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {message && (
              <div className="flex items-start gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                {message}
              </div>
            )}

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
                <User className="h-4 w-4 text-[#A78BFA]" />
                Username
              </label>

              <input
                type="text"
                required
                minLength={3}
                maxLength={30}
                value={form.username}
                onChange={(event) =>
                  updateField('username', event.target.value)
                }
                placeholder="Masukkan username"
                className="w-full rounded-xl border border-white/10 bg-[#080c11] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#A78BFA]/50"
              />

              <p className="mt-2 text-xs text-white/30">
                Username minimal 3 dan maksimal 30 karakter.
              </p>
            </div>

            <div>
              <label className="mb-3 flex items-center gap-2 text-sm font-medium text-white/80">
                <ImageIcon className="h-4 w-4 text-[#A78BFA]" />
                Foto Profil
              </label>

              <div className="flex flex-col items-center gap-4 rounded-xl border border-white/10 bg-[#080c11] p-5 sm:flex-row">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5">
                  {form.avatar ? (
                    <img
                      src={form.avatar}
                      alt="Pratinjau foto profil"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-10 w-10 text-white/20" />
                  )}
                </div>

                <div className="flex w-full flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAvatar || saving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-4 py-3 text-sm font-semibold text-[#C4B5FD] transition hover:bg-[#A78BFA]/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploadingAvatar ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Mengunggah foto...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Pilih dari Gallery
                      </>
                    )}
                  </button>

                  {form.avatar && (
                    <button
                      type="button"
                      onClick={removeAvatar}
                      disabled={uploadingAvatar || saving}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-2 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Hapus foto
                    </button>
                  )}

                  <p className="text-center text-xs text-white/30 sm:text-left">
                    JPEG, PNG, atau WebP. Maksimal 3 MB.
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarSelect}
                className="hidden"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
                <FileText className="h-4 w-4 text-[#A78BFA]" />
                Bio
              </label>

              <textarea
                rows={5}
                maxLength={500}
                value={form.bio}
                onChange={(event) =>
                  updateField('bio', event.target.value)
                }
                placeholder="Ceritakan sedikit tentang dirimu..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#080c11] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/25 focus:border-[#A78BFA]/50"
              />

              <p className="mt-2 text-right text-xs text-white/30">
                {form.bio.length}/500
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080c11] p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">
                    Arsip Story
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-white/40">
                    Simpan Story milikmu secara otomatis setelah masa tayangnya berakhir 24 jam.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={storyArchiveEnabled}
                  aria-label="Aktifkan arsip Story"
                  disabled={savingArchive || saving}
                  onClick={handleArchiveToggle}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
                    storyArchiveEnabled
                      ? 'bg-[#A78BFA]'
                      : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      storyArchiveEnabled
                        ? 'translate-x-6'
                        : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <p className="mt-3 text-xs text-white/50">
                Status: {savingArchive
                  ? 'Menyimpan...'
                  : storyArchiveEnabled
                    ? 'Aktif'
                    : 'Nonaktif'}
              </p>
            </div>

            <div className="border-t border-white/10 pt-5">
              <button
                type="submit"
                disabled={saving || uploadingAvatar || savingArchive}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A78BFA] px-5 py-3 font-semibold text-[#090710] transition hover:bg-[#b9a3ff] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Simpan Perubahan
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}
    
