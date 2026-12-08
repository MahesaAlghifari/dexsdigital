import { type FormEvent, useState } from 'react'
import { useLoaderData, useRouteLoaderData } from 'react-router'
import { ABOUT_TEAM_DEFAULT } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import { SITE_SETTINGS } from '@/data/site'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import { submitLead } from '@/services/leadsService'
import type { AboutData, SiteSettings } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '@/utils/whatsapp'
import { MarqueeTicker } from '@/components/home/MarqueeTicker'
import { CtaSection } from '@/components/ui/CtaSection'
import { EditorialLabelStack } from '@/components/ui/EditorialLabelStack'
import { SubpageHero } from '@/components/ui/SubpageHero'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AboutPage() {
  usePageMeta('About | Dexs Digital')
  useAutoIntroScroll('about-mvp')
  const data = useLoaderData() as AboutData
  const siteSettings = (useRouteLoaderData('root') as SiteSettings | undefined) ?? SITE_SETTINGS
  const whatsappUrl = buildWhatsAppUrl(siteSettings.whatsappNumber, siteSettings.whatsappMessage)
  const whatsappDisplay = formatWhatsAppDisplay(siteSettings.whatsappNumber)
  const capHeading = data.capabilitiesHeading?.title
    ? data.capabilitiesHeading
    : { eyebrow: 'OUR CAPABILITIES', title: 'Strategy through execution.' }
  const customShowcaseUrl = data.showcaseImageUrl?.trim() ? resolveMediaUrl(data.showcaseImageUrl) : null
  const teamMembers =
    data.teamMembers && data.teamMembers.length > 0 ? data.teamMembers : ABOUT_TEAM_DEFAULT

  const [activePhilosophyIdx, setActivePhilosophyIdx] = useState(0)
  const [service, setService] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)

  async function handleQuickInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setFormSuccess(null)

    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanDetails = details.trim()

    if (!cleanName || !cleanEmail || !EMAIL_RE.test(cleanEmail) || !service) {
      setFormError('Please select a service and enter your name and valid email.')
      return
    }

    setSubmitting(true)
    try {
      await submitLead({
        name: cleanName,
        email: cleanEmail,
        phone: phone.trim() || undefined,
        company: company.trim() || 'Direct About Inquiry',
        service,
        details: cleanDetails || 'Requested direct consultation from About page.',
      })
      setFormSuccess(`Thanks, ${cleanName}. Your inquiry is logged and our team responds ${siteSettings.responseTimeText.toLowerCase()}`)
      setService('')
      setName('')
      setPhone('')
      setCompany('')
      setEmail('')
      setDetails('')
    } catch {
      setFormError('Unable to send your message right now. Please reach us directly via email or WhatsApp above.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SubpageHero
        pattern="about"
        backgroundImageUrl="/media/studio/studio-workspace.webp"
        eyebrow={data.hero.eyebrow || 'ABOUT DEXS DIGITAL'}
        title={data.hero.title}
        text={data.hero.text}
      />

      <section
        id="about-mvp"
        className="scroll-mt-20 bg-white py-12 sm:py-16 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16"
      >
        <div className="shell">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <span className="mb-3 inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.14em] text-white uppercase">
                {data.whoWeAre.eyebrow}
              </span>
              <h2 className="font-display text-[clamp(28px,3.4vw,44px)] leading-[1.06] font-extrabold tracking-[-0.02em] text-navy uppercase">
                {data.whoWeAre.title}
              </h2>
            </div>

            <div className="space-y-4 text-base leading-relaxed text-slate lg:col-span-7">
              <p>{data.whoWeAre.text}</p>
              <p>
                <span className="mr-2 inline-block bg-navy px-2 py-0.5 font-display text-[10px] font-extrabold tracking-[0.12em] text-white uppercase">
                  {data.mission.eyebrow}
                </span>
                <strong className="font-display font-bold text-navy">{data.mission.title}</strong> — {data.mission.text}
              </p>
            </div>
          </div>
        </div>
      </section>

      {customShowcaseUrl && (
        <section
          aria-label="Studio Showcase"
          className="scroll-mt-20 border-y-4 border-blue bg-navy lg:flex lg:min-h-[calc(100svh-80px)] lg:items-center"
        >
          <div className="aspect-[16/9] w-full overflow-hidden rounded-none bg-navy sm:aspect-[21/9] lg:aspect-auto lg:h-[calc(100svh-88px)]">
            <img
              src={customShowcaseUrl}
              alt={data.showcaseImageAlt?.trim() || 'Dexs Digital creative studio workspace'}
              className="h-full w-full object-cover object-center"
              loading="eager"
            />
          </div>
        </section>
      )}

      <section className="border-t border-line/60 bg-white py-14 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16">
        <div className="shell">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <EditorialLabelStack
                kicker="SAY HELLO TO"
                headline={data.philosophy.eyebrow || 'OUR PHILOSOPHY'}
                subBadge={data.philosophy.title}
                sticky
              />
            </div>

            <div className="space-y-12 lg:col-span-7">
              <div className="border-t border-line" role="list" aria-label="Studio philosophy principles">
                {data.philosophy.items.map((item, idx) => {
                  const isActive = activePhilosophyIdx === idx
                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => setActivePhilosophyIdx(idx)}
                      onMouseEnter={() => setActivePhilosophyIdx(idx)}
                      aria-pressed={isActive}
                      className={`group flex w-full items-baseline gap-5 border-b border-line px-2 py-5 text-left transition-colors ${
                        isActive ? 'bg-ice/75' : 'hover:bg-ice/45'
                      }`}
                    >
                      <span
                        className={`inline-block shrink-0 rounded-none px-2.5 py-1 font-display text-xs font-bold transition-colors ${
                          isActive
                            ? 'bg-blue text-white'
                            : 'bg-navy/15 text-navy/60 group-hover:bg-blue/65 group-hover:text-white'
                        }`}
                      >
                        {item.number}
                      </span>
                      <h3
                        className={`font-display text-xl font-bold transition-all sm:text-2xl ${
                          isActive ? 'text-navy opacity-100' : 'text-navy/35 group-hover:text-navy/75'
                        }`}
                      >
                        {item.title}
                      </h3>
                    </button>
                  )
                })}
              </div>

              <div>
                <p className="font-display text-xs font-bold tracking-[0.16em] text-blue uppercase">
                  {capHeading.eyebrow}
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em] text-navy uppercase sm:text-3xl">
                  {capHeading.title}
                </h3>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {data.capabilities.map((cap) => (
                    <div
                      key={cap}
                      className="flex items-center gap-3 rounded-none border border-line bg-ice px-5 py-4 font-display text-sm font-bold text-navy uppercase"
                    >
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-blue" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Our Team" className="border-t border-line/60 bg-white py-14 lg:min-h-[calc(100svh-80px)] lg:py-20">
        <div className="shell">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <EditorialLabelStack
                kicker="SAY"
                headline="HELLO"
                subBadge="TO SOME OF THE TEAM"
                sticky
              />
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 gap-x-8 gap-y-12 pb-16 sm:grid-cols-2 sm:gap-x-10 lg:pb-24">
                {teamMembers.map((member, idx) => (
                  <article
                    key={`${member.name}-${idx}`}
                    className={idx % 2 === 1 ? 'sm:translate-y-16 lg:translate-y-24' : ''}
                  >
                    <div className="aspect-[5/6] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-ice to-soft/60 px-2 pt-3">
                      <img
                        src={resolveMediaUrl(member.imageUrl)}
                        alt={`${member.name} — ${member.role}`}
                        className="h-full w-full object-contain object-bottom"
                        loading="lazy"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-base font-extrabold text-navy uppercase">
                      {member.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate">{member.role}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Direct Contact and Quick Brief"
        className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col"
      >
        <MarqueeTicker leadText="GET IN" accentText="TOUCH" />

        <div className="bg-white py-12 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-16">
          <div className="shell">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <a
              href={`mailto:${siteSettings.contactEmail}`}
              className="rounded-none border-2 border-navy bg-ice p-6 transition hover:bg-white"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-none bg-navy text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="16" x="2" y="4" rx="1" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
              <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">EMAIL</span>
              <p className="mt-1.5 font-display text-base font-bold text-blue break-all">{siteSettings.contactEmail}</p>
            </a>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-none border-2 border-navy bg-ice p-6 transition hover:bg-white"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-none bg-[#15803d] text-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Zm-8.46 18.32h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
                  </svg>
                </div>
                <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">WHATSAPP</span>
                <p className="mt-1.5 font-display text-base font-bold text-[#15803d]">
                  Chat via WhatsApp {whatsappDisplay ? `(${whatsappDisplay})` : ''}
                </p>
              </a>
            ) : (
              <div className="rounded-none border-2 border-navy bg-ice p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-none bg-[#15803d] text-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Z" />
                  </svg>
                </div>
                <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">WHATSAPP</span>
                <p className="mt-1.5 text-sm text-slate">Available via contact inquiry</p>
              </div>
            )}

            <div className="rounded-none border-2 border-navy bg-ice p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-none bg-blue text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">
                RESPONSE TIME
              </span>
              <p className="mt-1.5 font-display text-base font-bold text-navy">{siteSettings.responseTimeText}</p>
            </div>
          </div>

          <form
            id="about-contact-form"
            onSubmit={handleQuickInquiry}
            noValidate
            className="mt-14 border-t-2 border-navy pt-10"
          >
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:pr-14 lg:pr-16">
              <div>
                <span className="inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.14em] text-white uppercase">
                  QUICK BRIEF
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.02em] text-navy uppercase sm:text-3xl">
                  Start a direct project inquiry.
                </h3>
              </div>
              <p className="text-xs font-medium tracking-[0.06em] text-slate uppercase">
                Reply guarantee: {siteSettings.responseTimeText}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              <div>
                <label htmlFor="about-service" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  Service Required *
                </label>
                <select
                  id="about-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  required
                  className="mt-1 w-full rounded-none border-0 border-b border-navy bg-transparent py-3 text-sm text-navy focus:border-blue focus:outline-none"
                >
                  <option value="">Select a service...</option>
                  {CONTACT_DATA.serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="about-name" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  Name *
                </label>
                <input
                  id="about-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                  className="mt-1 w-full rounded-none border-0 border-b border-navy bg-transparent py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="about-phone" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  Phone Number
                </label>
                <input
                  id="about-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 812-3456-7890"
                  className="mt-1 w-full rounded-none border-0 border-b border-navy bg-transparent py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="about-company" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  Company
                </label>
                <input
                  id="about-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company or brand name"
                  className="mt-1 w-full rounded-none border-0 border-b border-navy bg-transparent py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="about-email" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  Email *
                </label>
                <input
                  id="about-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="mt-1 w-full rounded-none border-0 border-b border-navy bg-transparent py-3 text-sm text-navy placeholder:text-slate focus:border-blue focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="about-details" className="block font-display text-[11px] font-bold tracking-[0.12em] text-navy uppercase">
                  Project Scope / Notes
                </label>
                <textarea
                  id="about-details"
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Share goals, timeline, or links you would like us to review."
                  className="mt-2 w-full rounded-none border border-navy bg-transparent p-3.5 text-sm text-navy placeholder:text-slate focus:border-blue focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 items-center justify-center rounded-none bg-blue px-8 py-4 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-navy disabled:opacity-60"
              >
                {submitting ? 'SENDING...' : 'SEND MESSAGE'}
              </button>
            </div>

            {formError && (
              <p role="alert" className="mt-4 border-l-4 border-danger bg-ice px-4 py-3 text-xs font-medium text-danger">
                {formError}
              </p>
            )}

            {formSuccess && (
              <p role="status" className="mt-4 border-l-4 border-blue bg-ice px-4 py-3 text-xs font-medium text-navy">
                {formSuccess}
              </p>
            )}
          </form>
          </div>
        </div>
      </section>

      <CtaSection />
    </>
  )
}
