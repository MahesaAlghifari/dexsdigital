import { type FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import dexsLogo from '@/assets/logo-dexs.png'
import { usePageMeta } from '@/hooks/usePageMeta'
import { hasSupabase } from '@/lib/supabase'
import { getVerifiedAdminSession, signInAdmin } from '@/services/adminAuthService'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  AdminNotice,
} from '@/components/admin/AdminUi'

export default function AdminLoginPage() {
  usePageMeta('Admin Sign In | Dexs Digital', 'Sign in to Dexs Digital Admin.', { noIndex: true })
  const navigate = useNavigate()
  const supabaseReady = hasSupabase()

  const [checkingSession, setCheckingSession] = useState(supabaseReady)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [authError, setAuthError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!supabaseReady) return
    let active = true
    getVerifiedAdminSession()
      .then((verified) => {
        if (!active) return
        if (verified) {
          navigate('/admin', { replace: true })
        } else {
          setCheckingSession(false)
        }
      })
      .catch(() => {
        if (active) setCheckingSession(false)
      })
    return () => {
      active = false
    }
  }, [navigate, supabaseReady])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAuthError(null)

    const nextErrors: { email?: string; password?: string } = {}
    if (!email.trim()) {
      nextErrors.email = 'Admin email is required.'
    }
    if (!password) {
      nextErrors.password = 'Password is required.'
    }
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (!supabaseReady) {
      setAuthError('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
      return
    }

    setSubmitting(true)
    try {
      await signInAdmin(email, password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-ice px-4 py-8 sm:px-8">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 sm:gap-4">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap"
          aria-label="Dexs Digital Website"
        >
          <img src={dexsLogo} alt="DEXS DIGITAL" className="h-9 w-auto object-contain" />
          <span className="rounded-full bg-soft px-2.5 py-0.5 text-[10px] font-bold tracking-[0.08em] text-blue">
            Admin
          </span>
        </Link>

        <Link to="/" className={ADMIN_PILL_BTN_SECONDARY}>
          ← Back to Website
        </Link>
      </header>

      <main className="mx-auto my-8 w-full max-w-md rounded-3xl border border-line/50 bg-white p-8 shadow-[0_12px_40px_rgba(17,24,39,0.06)] sm:p-10">
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-blue">
          ADMINISTRATOR ACCESS
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.04em] text-navy sm:text-4xl">
          Sign in to Admin.
        </h1>
        <p className="mt-2.5 text-sm leading-[1.6] text-slate">
          Authorized Dexs Digital administrators only. Accounts must be verified in{' '}
          <code className="rounded-md bg-ice px-1.5 py-0.5 text-xs text-navy">admin_users</code>.
        </p>

        {!supabaseReady && (
          <div className="mt-6">
            <AdminNotice
              type="error"
              message="Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local."
            />
          </div>
        )}

        {checkingSession ? (
          <div className="mt-8 space-y-4" aria-busy="true" aria-label="Checking existing session">
            <div className="h-12 rounded-xl bg-ice" />
            <div className="h-12 rounded-xl bg-ice" />
            <div className="h-12 rounded-full bg-ice" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="admin-email" className="text-xs font-semibold text-navy">
                Admin Email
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
                placeholder="admin@dexsdigital.com"
              />
              {fieldErrors.email && (
                <small id="admin-email-error" role="alert" className="text-xs text-danger">
                  {fieldErrors.email}
                </small>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="admin-password" className="text-xs font-semibold text-navy">
                Password
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }}
                aria-required="true"
                aria-invalid={!!fieldErrors.password || undefined}
                aria-describedby={fieldErrors.password ? 'admin-password-error' : undefined}
                className={ADMIN_INPUT_CLASS}
                placeholder="••••••••"
              />
              {fieldErrors.password && (
                <small id="admin-password-error" role="alert" className="text-xs text-danger">
                  {fieldErrors.password}
                </small>
              )}
            </div>

            {authError && <AdminNotice type="error" message={authError} />}

            <button
              type="submit"
              disabled={submitting}
              className={`${ADMIN_PILL_BTN_PRIMARY} mt-2 min-h-12 w-full`}
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowIcon />
            </button>
          </form>
        )}
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-slate">
        Protected by Supabase Auth &amp; Row Level Security · Noindex enforced
      </footer>
    </div>
  )
}
