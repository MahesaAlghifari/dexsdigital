import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useLoaderData, useRouteLoaderData, useSearchParams } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeContactData, localizeSiteSettings, useLanguage } from '@/i18n'
import { submitLead } from '@/services/leadsService'
import type { ContactData, LeadFieldName, LeadFormErrors, SiteSettings } from '@/types'
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '@/utils/whatsapp'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { SubpageHero } from '@/components/ui/SubpageHero'

export default function ContactPage() {
  const { lang, t } = useLanguage()
  usePageMeta(t.meta.contact.title, t.meta.contact.description)
  useAutoIntroScroll('contact-mvp')
  const rawData = useLoaderData() as ContactData
  const data = localizeContactData(rawData, lang)
  const rawSettings = (useRouteLoaderData('root') as SiteSettings | undefined) ?? SITE_SETTINGS
  const siteSettings = localizeSiteSettings(rawSettings, lang)
  const [searchParams] = useSearchParams()

  const requestedService = searchParams.get('service') ?? ''
  const initialService = data.serviceOptions.includes(requestedService) ? requestedService : ''

  const whatsappUrl = buildWhatsAppUrl(siteSettings.whatsappNumber, siteSettings.whatsappMessage)
  const whatsappDisplay = formatWhatsAppDisplay(siteSettings.whatsappNumber)
  const contactEmail = siteSettings.contactEmail || data.side.email
  const responseTimeText = siteSettings.responseTimeText || data.side.responseTime

  const [serviceValue, setServiceValue] = useState(initialService)
  const [sent, setSent] = useState(false)
  const [submitMode, setSubmitMode] = useState<'supabase' | 'prototype' | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [errors, setErrors] = useState<LeadFormErrors>({})
  const { copied, copy } = useCopyFeedback()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    setServiceValue(initialService)
  }, [initialService])

  function clearError(fieldName: string) {
    if (!fieldName || !(fieldName in errors)) return
    setErrors((prev) => {
      const next = { ...prev }
      delete next[fieldName as LeadFieldName]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    const formData = new FormData(event.currentTarget)
    const next: LeadFormErrors = {}

    const requiredFields: LeadFieldName[] = ['name', 'email', 'phone', 'company', 'service', 'details']
    for (const key of requiredFields) {
      if (!String(formData.get(key) ?? '').trim()) {
        next[key] = t.contact.errorRequired
      }
    }

    const emailVal = String(formData.get('email') ?? '').trim()
    if (emailVal && !/^\S+@\S+\.\S+$/.test(emailVal)) {
      next.email = t.contact.errorEmailInvalid
    }

    const phoneVal = String(formData.get('phone') ?? '').trim()
    if (phoneVal && phoneVal.replace(/[^\d]/g, '').length < 8) {
      next.phone = t.contact.errorPhoneInvalid
    }

    setErrors(next)
    if (Object.keys(next).length > 0) {
      const firstKey = Object.keys(next)[0]
      formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      const response = await submitLead({
        name: String(formData.get('name') ?? '').trim(),
        email: emailVal,
        phone: phoneVal,
        company: String(formData.get('company') ?? '').trim(),
        service: String(formData.get('service') ?? '').trim(),
        details: String(formData.get('details') ?? '').trim(),
      })
      setSubmitMode(response.mode)
      setSent(true)
    } catch {
      setSubmitError(t.contact.errorSubmit)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <SubpageHero
        pattern="contact"
        eyebrow={data.hero.eyebrow}
        title={data.hero.title}
        text={data.hero.text}
      />

      <section id="contact-mvp" className="shell scroll-mt-24 pt-8 pb-20 lg:pt-12 lg:pb-28">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-12">
          <aside className="rounded-none bg-ice p-7 sm:p-9">
            <h2 className="font-display text-2xl font-bold text-navy sm:text-[28px]">{data.side.heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate">{data.side.description}</p>

            <div className="mt-7 space-y-4">
              <div className="rounded-none bg-white p-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-soft text-blue">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">
                      {data.side.inquiriesLabel}
                    </span>
                    <a href={`mailto:${contactEmail}`} className="mt-1 block truncate font-display text-sm font-bold text-blue hover:underline">
                      {contactEmail}
                    </a>
                    <button
                      type="button"
                      onClick={() => void copy(contactEmail)}
                      aria-label={`Copy ${contactEmail}`}
                      className="mt-3 inline-flex min-h-9 items-center rounded-none border border-line bg-ice/60 px-3.5 text-xs font-semibold text-navy hover:border-blue hover:text-blue"
                    >
                      {copied ? t.contact.sideEmailCopied : t.contact.sideEmailCopy}
                    </button>
                    <span className="sr-only" aria-live="polite">
                      {copied ? `Copied ${contactEmail} to clipboard.` : ''}
                    </span>
                  </div>
                </div>
              </div>

              {whatsappUrl && (
                <div className="rounded-none bg-white p-5">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-[#25D366]/15 text-[#15803d]">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Zm-8.46 18.32h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
                      </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">
                        {t.contact.whatsappHeading}
                      </span>
                      {whatsappDisplay && <p className="mt-1 text-xs font-medium text-slate">{whatsappDisplay}</p>}
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex min-h-10 items-center rounded-none bg-[#25D366] px-4 text-xs font-semibold text-white transition hover:bg-[#1fb857]"
                      >
                        {t.contact.whatsappChatBtn}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-none bg-white p-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-ice text-navy">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">
                      {data.side.responseLabel}
                    </span>
                    <p className="mt-1 font-display text-base font-bold text-navy">{responseTimeText}</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <div className="rounded-none border border-line/70 bg-white p-7 shadow-sm sm:p-10">
            {sent ? (
              <div className="py-4">
                <span
                  className="mb-8 grid h-12 w-12 place-items-center rounded-none bg-blue text-white"
                  aria-hidden="true"
                >
                  ✓
                </span>
                <p className="mb-4 text-xs font-semibold tracking-[0.15em] text-blue">{t.contact.receivedEyebrow}</p>
                <h2 className="font-display text-3xl font-bold text-navy sm:text-4xl">{t.contact.receivedHeading}</h2>
                <p className="my-5 max-w-xl text-slate">
                  {submitMode === 'supabase'
                    ? t.contact.receivedBodySupabase
                    : t.contact.receivedBodyPreview}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false)
                    setSubmitMode(null)
                    setServiceValue(initialService)
                  }}
                  className="link-shift inline-flex min-h-11 items-center gap-3.5 border-b border-navy bg-transparent py-2.5 text-sm font-semibold hover:gap-5 hover:border-blue hover:text-blue"
                >
                  {t.contact.sendAnother} <ArrowIcon />
                </button>
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                onInput={(e) => clearError((e.target as HTMLElement).getAttribute('name') || '')}
                onChange={(e) => clearError((e.target as HTMLElement).getAttribute('name') || '')}
                noValidate
                className="grid grid-cols-1 gap-5 md:grid-cols-2"
              >
                <FormField label={t.contact.labelName} name="name" error={errors.name} required autoComplete="name" />
                <FormField
                  label={t.contact.labelEmail}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  error={errors.email}
                  required
                />
                <FormField
                  label={t.contact.labelPhone}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder={t.contact.placeholderPhone}
                  error={errors.phone}
                  required
                />
                <FormField
                  label={t.contact.labelCompany}
                  name="company"
                  autoComplete="organization"
                  error={errors.company}
                  required
                />

                <div className="flex flex-col gap-2 md:col-span-full">
                  <label htmlFor="contact-service" className="text-xs font-semibold">
                    {t.contact.labelService}
                  </label>
                  <select
                    id="contact-service"
                    name="service"
                    value={serviceValue}
                    onChange={(e) => setServiceValue(e.target.value)}
                    aria-required="true"
                    aria-invalid={!!errors.service || undefined}
                    aria-describedby={errors.service ? 'contact-service-error' : undefined}
                    className="w-full rounded-none border border-line bg-white px-4 py-[15px] text-base focus:border-blue focus:shadow-[0_0_0_3px_rgba(36,91,219,0.08)] lg:text-sm"
                  >
                    <option value="" disabled>
                      {t.contact.selectServicePlaceholder}
                    </option>
                    {data.serviceOptions.map((option) => (
                      <option key={option} value={option}>
                        {t.contact.serviceOptionLabels[option] ?? option}
                      </option>
                    ))}
                  </select>
                  {errors.service && (
                    <small id="contact-service-error" role="alert" className="text-xs text-danger">
                      {errors.service}
                    </small>
                  )}
                </div>

                <div className="flex flex-col gap-2 md:col-span-full">
                  <label htmlFor="contact-details" className="text-xs font-semibold">
                    {t.contact.labelDetails}
                  </label>
                  <textarea
                    id="contact-details"
                    name="details"
                    rows={5}
                    aria-required="true"
                    aria-invalid={!!errors.details || undefined}
                    aria-describedby={errors.details ? 'contact-details-error' : undefined}
                    placeholder={t.contact.placeholderDetails}
                    className="w-full rounded-none border border-line bg-white px-4 py-[15px] text-base focus:border-blue focus:shadow-[0_0_0_3px_rgba(36,91,219,0.08)] lg:text-sm"
                  />
                  {errors.details && (
                    <small id="contact-details-error" role="alert" className="text-xs text-danger">
                      {errors.details}
                    </small>
                  )}
                </div>

                {submitError && (
                  <p role="alert" className="text-sm text-danger md:col-span-full">
                    {submitError}
                  </p>
                )}

                <div className="md:col-span-full pt-1">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? t.contact.submittingBtn : t.contact.submitBtn} <ArrowIcon />
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
