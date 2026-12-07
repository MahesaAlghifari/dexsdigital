import { type FormEvent, useState } from 'react'
import { HOME_BRIEF_DEFAULT } from '@/data/services'
import { submitLead } from '@/services/leadsService'
import type { HomeBriefSectionCopy } from '@/types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function HomeBriefSection({ copy }: { copy?: HomeBriefSectionCopy }) {
  const c = copy?.heading ? copy : HOME_BRIEF_DEFAULT
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    const cleanEmail = email.trim()
    if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address to subscribe.')
      return
    }

    setSubmitting(true)
    try {
      await submitLead({
        name: 'Digital Brief Subscriber',
        email: cleanEmail,
        company: 'Newsletter Subscription',
        service: 'Digital Brief',
        details: 'Subscribed via Homepage Digital Brief form.',
      })
      setSuccessMsg('You are subscribed to Digital Brief. Expect actionable notes in your inbox.')
      setEmail('')
    } catch {
      setErrorMsg('Unable to save your subscription right now. Please try again shortly.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      aria-label={c.heading}
      className="border-t border-line/60 bg-ice py-16 text-navy sm:py-20 lg:py-24"
    >
      <div className="shell">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex justify-center lg:col-span-5">
            <div className="w-full max-w-[340px] rounded-none border-2 border-navy bg-white p-7 shadow-[10px_10px_0_0_#111827]">
              <span className="inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.16em] text-white uppercase">
                DEXS EDITORIAL ISSUE
              </span>

              <p className="mt-5 font-display text-4xl leading-none font-extrabold tracking-[-0.03em] text-navy uppercase">
                THE BRIEF
              </p>

              <span className="mt-3 inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.14em] text-eyebrow-navy uppercase">
                DIGITAL GROWTH PLAYBOOK
              </span>

              <div className="mt-6 border-t-2 border-navy pt-5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 260 110"
                  fill="none"
                  className="h-auto w-full"
                >
                  <rect x="2" y="2" width="256" height="106" stroke="#111827" strokeWidth="2" />
                  <rect x="18" y="18" width="96" height="74" fill="#245BDB" />
                  <path d="M36 44H96M36 56H82M36 68H68" stroke="#FFFFFF" strokeWidth="4" />
                  <rect x="130" y="18" width="112" height="22" fill="#111827" />
                  <rect x="130" y="50" width="84" height="10" fill="#DCE7FF" />
                  <rect x="130" y="68" width="112" height="10" fill="#111827" fillOpacity="0.16" />
                  <rect x="130" y="84" width="60" height="8" fill="#245BDB" />
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div>
              <p className="font-display text-xs font-semibold tracking-[0.16em] text-navy uppercase">
                {c.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.02em] text-navy uppercase sm:text-5xl">
                {c.heading}
              </h2>
            </div>

            <div className="space-y-4 rounded-none border border-line bg-white p-6">
              <p className="font-display text-xs font-bold tracking-[0.14em] text-navy uppercase">
                {c.boxTitle}
              </p>
              <p className="text-sm leading-relaxed text-slate">{c.boxBody}</p>
              <div className="rounded-none bg-navy px-4 py-3 text-xs leading-relaxed text-white">
                {c.highlightText}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="pt-1">
              <label htmlFor="home-brief-email" className="sr-only">
                Email address for Digital Brief
              </label>
              <input
                id="home-brief-email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errorMsg) setErrorMsg(null)
                }}
                placeholder={c.emailPlaceholder}
                autoComplete="email"
                required
                className="w-full rounded-none border border-line bg-white px-4 py-3.5 text-sm text-navy placeholder:text-slate focus:border-blue focus:outline-none"
              />

              <button
                type="submit"
                disabled={submitting}
                className="mt-3 inline-flex min-h-11 items-center rounded-none bg-blue px-7 py-3 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-navy disabled:opacity-60"
              >
                {submitting ? 'SUBSCRIBING...' : c.buttonLabel}
              </button>

              {errorMsg && (
                <p role="alert" className="mt-3 border-l-4 border-danger bg-white px-4 py-3 text-xs font-medium text-danger">
                  {errorMsg}
                </p>
              )}

              {successMsg && (
                <p role="status" className="mt-3 border-l-4 border-blue bg-white px-4 py-3 text-xs font-medium text-navy">
                  {successMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
