import { type FormEvent, useState } from 'react'
import { HOME_BRIEF_DEFAULT } from '@/data/services'
import { useSectionInView } from '@/hooks/useSectionInView'
import { useLanguage } from '@/i18n'
import { submitLead } from '@/services/leadsService'
import type { HomeBriefSectionCopy } from '@/types'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function HomeBriefSection({ copy }: { copy?: HomeBriefSectionCopy }) {
  const { ref, inView } = useSectionInView<HTMLElement>({ threshold: 0.1 })
  const { t } = useLanguage()
  const c = copy?.heading ? copy : HOME_BRIEF_DEFAULT
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorKey, setErrorKey] = useState<'invalid' | 'failed' | null>(null)
  const [subscribed, setSubscribed] = useState(false)

  const errorMsg =
    errorKey === 'invalid' ? t.home.briefErrorInvalid : errorKey === 'failed' ? t.home.briefErrorFailed : null
  const successMsg = subscribed ? t.home.briefSuccess : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorKey(null)
    setSubscribed(false)

    const cleanEmail = email.trim()
    if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
      setErrorKey('invalid')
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
      setSubscribed(true)
      setEmail('')
    } catch {
      setErrorKey('failed')
    } finally {
      setSubmitting(false)
    }
  }

  const inViewClass = inView ? 'is-inview' : ''

  return (
    <section
      ref={ref}
      aria-label={c.heading}
      className="scroll-mt-16 overflow-hidden border-t border-line/60 bg-ice py-10 text-navy sm:scroll-mt-20 sm:py-16 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16 lg:snap-start"
    >
      <div className="shell">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="hidden justify-center lg:col-span-5 lg:flex">
            <div className="relative w-full max-w-[280px] sm:max-w-[340px]">
              <div
                aria-hidden="true"
                className={`dexs-brief-shadow-box absolute -right-2 -bottom-2 h-full w-full rounded-none border-2 border-navy bg-blue/15 ${inViewClass}`}
              />
              <div
                className={`dexs-brief-card relative rounded-none border-2 border-navy bg-white p-5 shadow-[8px_8px_0_0_#111827] sm:p-7 sm:shadow-[10px_10px_0_0_#111827] ${inViewClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.16em] text-white uppercase">
                    {t.home.briefIssueBadge}
                  </span>
                  <span className="font-display text-[10px] font-bold tracking-[0.14em] text-navy uppercase">
                    {t.home.briefMonograph}
                  </span>
                </div>

                <p className="mt-4 font-display text-3xl leading-none font-extrabold tracking-[-0.03em] text-navy uppercase sm:text-4xl">
                  {t.home.briefCardTitle}
                </p>

                <span className="mt-2.5 inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.14em] text-eyebrow-navy uppercase">
                  {t.home.briefPlaybookBadge}
                </span>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-navy/15 py-2.5 sm:mt-5 sm:py-3">
                  <div
                    className={`dexs-brief-metric ${inViewClass}`}
                    style={{ transitionDelay: inView ? '180ms' : '0ms' }}
                  >
                    <p className="font-display text-xs font-extrabold text-blue sm:text-sm">98</p>
                    <p className="font-display text-[9px] font-bold tracking-[0.08em] text-slate uppercase">{t.home.briefMetricScore}</p>
                  </div>
                  <div
                    className={`dexs-brief-metric ${inViewClass}`}
                    style={{ transitionDelay: inView ? '250ms' : '0ms' }}
                  >
                    <p className="font-display text-xs font-extrabold text-navy sm:text-sm">+3.4×</p>
                    <p className="font-display text-[9px] font-bold tracking-[0.08em] text-slate uppercase">{t.home.briefMetricRoas}</p>
                  </div>
                  <div
                    className={`dexs-brief-metric ${inViewClass}`}
                    style={{ transitionDelay: inView ? '320ms' : '0ms' }}
                  >
                    <p className="font-display text-xs font-extrabold text-navy sm:text-sm">&lt;0.8s</p>
                    <p className="font-display text-[9px] font-bold tracking-[0.08em] text-slate uppercase">{t.home.briefMetricLcp}</p>
                  </div>
                </div>

                <div className="mt-4 pt-1">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 260 82"
                    fill="none"
                    className="h-auto w-full"
                  >
                    <rect
                      x="2"
                      y="2"
                      width="256"
                      height="78"
                      stroke="#111827"
                      strokeWidth="2"
                      className={`dexs-brief-svg-frame ${inViewClass}`}
                    />
                    <rect
                      x="14"
                      y="14"
                      width="82"
                      height="54"
                      fill="#245BDB"
                      className={`dexs-brief-svg-block ${inViewClass}`}
                      style={{ transitionDelay: inView ? '180ms' : '0ms' }}
                    />
                    <path
                      d="M28 32H82M28 42H70M28 52H56"
                      stroke="#FFFFFF"
                      strokeWidth="3.5"
                      className={`dexs-brief-svg-lines ${inViewClass}`}
                    />
                    <rect
                      x="110"
                      y="14"
                      width="134"
                      height="16"
                      fill="#111827"
                      className={`dexs-brief-svg-block ${inViewClass}`}
                      style={{ transitionDelay: inView ? '220ms' : '0ms' }}
                    />
                    <rect
                      x="110"
                      y="38"
                      width="96"
                      height="9"
                      fill="#DCE7FF"
                      className={`dexs-brief-svg-block ${inViewClass}`}
                      style={{ transitionDelay: inView ? '280ms' : '0ms' }}
                    />
                    <rect
                      x="110"
                      y="54"
                      width="134"
                      height="8"
                      fill="#111827"
                      fillOpacity="0.16"
                      className={`dexs-brief-svg-block ${inViewClass}`}
                      style={{ transitionDelay: inView ? '340ms' : '0ms' }}
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className={`dexs-brief-form-panel space-y-3.5 sm:space-y-4 lg:col-span-7 ${inViewClass}`}>
            <div>
              <p className="font-display text-xs font-semibold tracking-[0.16em] text-navy uppercase">
                {c.eyebrow}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.02em] text-navy uppercase sm:mt-1.5 sm:text-5xl">
                {c.heading}
              </h2>
            </div>

            <div className="space-y-2.5 rounded-none border border-line bg-white p-4 sm:space-y-3 sm:p-6">
              <p className="font-display text-xs font-bold tracking-[0.14em] text-navy uppercase">
                {c.boxTitle}
              </p>
              <p className="text-sm leading-relaxed text-slate">{c.boxBody}</p>
              <div className="rounded-none bg-navy px-3.5 py-2.5 text-xs leading-relaxed text-white sm:px-4 sm:py-3">
                {c.highlightText}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="pt-1">
              <label htmlFor="home-brief-email" className="sr-only">
                {t.home.briefEmailLabel}
              </label>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
                <input
                  id="home-brief-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errorKey) setErrorKey(null)
                  }}
                  placeholder={c.emailPlaceholder}
                  autoComplete="email"
                  required
                  className="min-w-0 flex-1 rounded-none border border-line bg-white px-4 py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-none bg-blue px-7 py-3 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-navy disabled:opacity-60"
                >
                  {submitting ? t.home.briefSubmitting : c.buttonLabel}
                </button>
              </div>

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
