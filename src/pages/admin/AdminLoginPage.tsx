import { type FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import dexsLogo from '@/assets/logo-dexs.png'
import { usePageMeta } from '@/hooks/usePageMeta'
import { hasSupabase, supabase } from '@/lib/supabase'
import {
  getVerifiedAdminSession,
  sendPasswordResetEmail,
  signInAdmin,
  updateOwnPassword,
} from '@/services/adminAuthService'
import { getDefaultAdminRoute, translateSupabaseAuthError } from '@/utils/adminPermissions'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  AdminIcon,
  AdminNotice,
} from '@/components/admin/AdminUi'

type LoginViewMode = 'signin' | 'forgot' | 'recovery'

export default function AdminLoginPage() {
  usePageMeta('Masuk Admin | Dexs Digital', 'Masuk ke panel pengelolaan konten Dexs Digital.', { noIndex: true })
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const supabaseReady = hasSupabase()

  const reasonParam = searchParams.get('reason')
  const isRecoveryUrl =
    searchParams.get('type') === 'recovery' ||
    (typeof window !== 'undefined' && window.location.hash.includes('type=recovery'))

  const [mode, setMode] = useState<LoginViewMode>(isRecoveryUrl ? 'recovery' : 'signin')
  const [checkingSession, setCheckingSession] = useState(supabaseReady && !isRecoveryUrl)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Recovery new password fields
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showRecoveryPw, setShowRecoveryPw] = useState(false)

  const [fieldErrors, setFieldErrors] = useState<{
    email?: string
    password?: string
    newPassword?: string
    confirmPassword?: string
  }>({})
  const [notice, setNotice] = useState<{ type: 'error' | 'success' | 'info'; message: string } | null>(() =>
    reasonParam === 'inactive'
      ? { type: 'error', message: 'Akun Anda sedang dinonaktifkan oleh Admin.' }
      : null,
  )
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!supabaseReady || !supabase) {
      setCheckingSession(false)
      return
    }

    let active = true

    const { data: authSub } = supabase.auth.onAuthStateChange((event) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY') {
        setMode('recovery')
        setCheckingSession(false)
        setNotice({ type: 'info', message: 'Silakan buat kata sandi baru untuk akun Anda.' })
      }
    })

    if (!isRecoveryUrl) {
      getVerifiedAdminSession()
        .then((verified) => {
          if (!active) return
          if (verified) {
            navigate(getDefaultAdminRoute(verified), { replace: true })
          } else {
            setCheckingSession(false)
          }
        })
        .catch(() => {
          if (active) setCheckingSession(false)
        })
    } else {
      setCheckingSession(false)
    }

    return () => {
      active = false
      authSub.subscription.unsubscribe()
    }
  }, [navigate, supabaseReady, isRecoveryUrl])

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)

    const nextErrors: { email?: string; password?: string } = {}
    if (!email.trim()) {
      nextErrors.email = 'Alamat email wajib diisi.'
    }
    if (!password) {
      nextErrors.password = 'Kata sandi wajib diisi.'
    }
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (!supabaseReady) {
      setNotice({ type: 'error', message: 'Layanan login belum terhubung. Silakan coba beberapa saat lagi.' })
      return
    }

    setSubmitting(true)
    try {
      const session = await signInAdmin(email, password)
      navigate(getDefaultAdminRoute(session), { replace: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk ke dashboard.'
      setNotice({ type: 'error', message: translateSupabaseAuthError(msg) })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleForgotSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldErrors({ email: 'Masukkan alamat email yang valid.' })
      return
    }

    setSubmitting(true)
    try {
      await sendPasswordResetEmail(email.trim())
      setNotice({
        type: 'success',
        message: `Tautan atur ulang kata sandi sudah dikirim ke ${email.trim()}. Periksa kotak masuk atau folder spam Anda.`,
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim email pemulihan.'
      setNotice({ type: 'error', message: translateSupabaseAuthError(msg) })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRecoverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)

    const nextErrors: { newPassword?: string; confirmPassword?: string } = {}
    if (newPassword.length < 8) {
      nextErrors.newPassword = 'Kata sandi baru minimal 8 karakter.'
    }
    if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.'
    }
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await updateOwnPassword(newPassword)
      const verified = await getVerifiedAdminSession()
      if (verified) {
        navigate(getDefaultAdminRoute(verified), { replace: true })
      } else {
        setMode('signin')
        setNotice({
          type: 'success',
          message: 'Kata sandi baru berhasil disimpan. Silakan masuk menggunakan kata sandi baru Anda.',
        })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan kata sandi baru.'
      setNotice({ type: 'error', message: translateSupabaseAuthError(msg) })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-ice px-4 py-6 sm:px-8 sm:py-8">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap"
          aria-label="Kembali ke beranda Dexs Digital"
        >
          <img src={dexsLogo} alt="DEXS DIGITAL" className="h-9 w-auto object-contain" />
          <span className="rounded-full bg-soft px-2.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-blue">
            Admin
          </span>
        </Link>

        <Link to="/" className={ADMIN_PILL_BTN_SECONDARY}>
          ← Kembali ke Website
        </Link>
      </header>

      <main className="mx-auto my-8 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-line/60 bg-white shadow-[0_16px_50px_rgba(17,24,39,0.08)] lg:grid-cols-[1fr_1.05fr]">
        {/* Brand Panel (Desktop & Tablet) */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-white lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue/30 blur-3xl"
          />
          <div className="relative z-10 space-y-4">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-white/90 uppercase">
              Admin Dashboard
            </span>
            <h2 className="font-display text-3xl leading-tight font-extrabold tracking-[-0.03em]">
              Kelola konten, artikel, dan pesan klien dalam satu tempat.
            </h2>
            <p className="text-sm leading-relaxed text-white/75">
              Masuk dengan akun tim Dexs Digital Anda untuk memperbarui portofolio, menulis artikel Insights, dan menindaklanjuti pesan masuk.
            </p>
          </div>

          <div className="relative z-10 space-y-2 border-t border-white/15 pt-6 text-xs text-white/70">
            <p className="font-semibold text-white">DEXS DIGITAL</p>
            <p>Akses dilindungi berdasarkan peran akun masing-masing tim.</p>
          </div>
        </section>

        {/* Auth Form Column */}
        <section className="p-6 sm:p-10 lg:p-12">
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-blue uppercase">
            {mode === 'forgot'
              ? 'Pemulihan Akun'
              : mode === 'recovery'
                ? 'Buat Sandi Baru'
                : 'Akses Tim Admin'}
          </span>

          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.03em] text-navy sm:text-3xl">
            {mode === 'forgot'
              ? 'Lupa Kata Sandi?'
              : mode === 'recovery'
                ? 'Buat Kata Sandi Baru'
                : 'Masuk ke Dashboard'}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate">
            {mode === 'forgot'
              ? 'Masukkan email akun Anda. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi.'
              : mode === 'recovery'
                ? 'Masukkan kata sandi baru minimal 8 karakter untuk melanjutkan ke dashboard.'
                : 'Khusus anggota tim Dexs Digital yang terdaftar.'}
          </p>

          {!supabaseReady && (
            <div className="mt-5">
              <AdminNotice
                type="error"
                message="Layanan login belum tersedia saat ini. Silakan hubungi administrator."
              />
            </div>
          )}

          {checkingSession ? (
            <div className="mt-8 space-y-4" aria-busy="true" aria-label="Memeriksa sesi login">
              <div className="h-12 rounded-xl bg-ice" />
              <div className="h-12 rounded-xl bg-ice" />
              <div className="h-12 rounded-full bg-ice" />
            </div>
          ) : mode === 'forgot' ? (
            <form onSubmit={handleForgotSubmit} noValidate className="mt-7 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="forgot-email" className="text-xs font-semibold text-navy">
                  Alamat Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setFieldErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                  aria-required="true"
                  aria-invalid={!!fieldErrors.email || undefined}
                  className={ADMIN_INPUT_CLASS}
                  placeholder="nama@dexsdigital.com"
                />
                {fieldErrors.email && (
                  <small role="alert" className="text-xs text-danger">
                    {fieldErrors.email}
                  </small>
                )}
              </div>

              {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

              <button
                type="submit"
                disabled={submitting}
                className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 w-full`}
              >
                <span>{submitting ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Sandi'}</span>
                <ArrowIcon />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('signin')
                  setNotice(null)
                  setFieldErrors({})
                }}
                className="text-center text-xs font-semibold text-blue hover:underline"
              >
                ← Kembali ke halaman masuk
              </button>
            </form>
          ) : mode === 'recovery' ? (
            <form onSubmit={handleRecoverySubmit} noValidate className="mt-7 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="recovery-pw" className="text-xs font-semibold text-navy">
                  Kata Sandi Baru (Min. 8 karakter)
                </label>
                <div className="relative">
                  <input
                    id="recovery-pw"
                    type={showRecoveryPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value)
                      setFieldErrors((prev) => ({ ...prev, newPassword: undefined }))
                    }}
                    className={`${ADMIN_INPUT_CLASS} pr-11`}
                    placeholder="Minimal 8 karakter"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRecoveryPw((prev) => !prev)}
                    aria-label={showRecoveryPw ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate hover:text-navy"
                  >
                    <AdminIcon name={showRecoveryPw ? 'eyeOff' : 'eye'} />
                  </button>
                </div>
                {fieldErrors.newPassword && (
                  <small role="alert" className="text-xs text-danger">
                    {fieldErrors.newPassword}
                  </small>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="recovery-pw-confirm" className="text-xs font-semibold text-navy">
                  Ulangi Kata Sandi Baru
                </label>
                <input
                  id="recovery-pw-confirm"
                  type={showRecoveryPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                  }}
                  className={ADMIN_INPUT_CLASS}
                  placeholder="Ketik ulang kata sandi baru"
                />
                {fieldErrors.confirmPassword && (
                  <small role="alert" className="text-xs text-danger">
                    {fieldErrors.confirmPassword}
                  </small>
                )}
              </div>

              {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

              <button
                type="submit"
                disabled={submitting}
                className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 w-full`}
              >
                <span>{submitting ? 'Menyimpan...' : 'Simpan Kata Sandi & Masuk'}</span>
                <ArrowIcon />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('signin')
                  setNotice(null)
                  setFieldErrors({})
                }}
                className="text-center text-xs font-semibold text-blue hover:underline"
              >
                ← Kembali ke halaman masuk
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignIn} noValidate className="mt-7 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="admin-email" className="text-xs font-semibold text-navy">
                  Alamat Email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setFieldErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                  aria-required="true"
                  aria-invalid={!!fieldErrors.email || undefined}
                  aria-describedby={fieldErrors.email ? 'admin-email-error' : undefined}
                  className={ADMIN_INPUT_CLASS}
                  placeholder="nama@dexsdigital.com"
                />
                {fieldErrors.email && (
                  <small id="admin-email-error" role="alert" className="text-xs text-danger">
                    {fieldErrors.email}
                  </small>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="admin-password" className="text-xs font-semibold text-navy">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot')
                      setNotice(null)
                      setFieldErrors({})
                    }}
                    className="text-xs font-semibold text-blue hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setFieldErrors((prev) => ({ ...prev, password: undefined }))
                    }}
                    aria-required="true"
                    aria-invalid={!!fieldErrors.password || undefined}
                    aria-describedby={fieldErrors.password ? 'admin-password-error' : undefined}
                    className={`${ADMIN_INPUT_CLASS} pr-11`}
                    placeholder="Masukkan kata sandi"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate hover:text-navy"
                  >
                    <AdminIcon name={showPassword ? 'eyeOff' : 'eye'} />
                  </button>
                </div>
                {fieldErrors.password && (
                  <small id="admin-password-error" role="alert" className="text-xs text-danger">
                    {fieldErrors.password}
                  </small>
                )}
              </div>

              {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

              <button
                type="submit"
                disabled={submitting}
                className={`${ADMIN_PILL_BTN_PRIMARY} mt-1 min-h-12 w-full`}
              >
                <span>{submitting ? 'Memeriksa...' : 'Masuk ke Dashboard'}</span>
                <ArrowIcon />
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-slate">
        Dexs Digital · Area Terbatas Tim Internal
      </footer>
    </div>
  )
}
