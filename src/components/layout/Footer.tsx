import { Link } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { useLanguage } from '@/i18n'
import type { SiteSettings } from '@/types'
import { DEFAULT_SOCIAL_LINKS } from '@/utils/contentNormalization'
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '@/utils/whatsapp'

function SocialIcon({ label }: { label: string }) {
  const key = label.trim().toLowerCase()

  if (key.includes('linkedin')) {
    return (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.75 0h3.84v1.54h.05c.54-1.01 1.84-2.08 3.8-2.08 4.06 0 4.81 2.67 4.81 6.14V21h-4v-5.02c0-1.2-.02-2.74-1.67-2.74-1.68 0-1.93 1.31-1.93 2.65V21h-4V9.75Z" />
      </svg>
    )
  }

  if (key.includes('instagram')) {
    return (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" />
        <circle cx="12" cy="12" r="4" />
        <rect x="17.2" y="5.8" width="1.2" height="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  if (key.includes('threads')) {
    return (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M15.93 11.27a5.4 5.4 0 0 0-.25-.12c-.15-2.73-1.64-4.3-4.14-4.32h-.04c-1.5 0-2.74.64-3.51 1.8l1.62 1.11c.68-1.02 1.73-.94 1.89-.93 1.07.01 1.82.34 2.26.96.32.45.53 1.05.63 1.79a7.77 7.77 0 0 0-2.06-.21c-2.6.15-4.27 1.66-4.16 3.77.06 1.08.6 2 1.52 2.61.78.52 1.78.77 2.83.71 1.38-.07 2.46-.6 3.22-1.56.58-.73.94-1.67 1.11-2.86.67.4 1.17.93 1.44 1.57.47 1.09.5 2.88-.97 4.35-1.29 1.29-2.83 1.85-5.17 1.87-2.6-.02-4.56-.85-5.84-2.48-1.2-1.52-1.82-3.71-1.84-6.51.02-2.8.64-4.99 1.84-6.51C7.42 4.86 9.38 4.03 11.98 4c2.62.02 4.61.85 5.91 2.48.64.8 1.12 1.79 1.44 2.95l1.89-.5c-.38-1.43-.98-2.66-1.8-3.69C17.75 3.16 15.27 2.08 12.01 2.06h-.03C8.73 2.08 6.27 3.16 4.61 5.26 3.14 7.12 2.38 9.7 2.36 12.95v.01c.02 3.25.78 5.83 2.25 7.69 1.66 2.1 4.12 3.18 7.37 3.2h.02c2.85-.02 4.87-.77 6.55-2.45 2.17-2.16 2.1-4.88 1.39-6.53-.51-1.18-1.48-2.15-2.81-2.8-.38-.31-.78-.58-1.2-.8Zm-3.68 4.9c-1.15.07-2.34-.45-2.4-1.56-.05-.83.59-1.75 2.51-1.86.22-.01.43-.02.64-.02.69 0 1.33.07 1.92.2-.22 2.74-1.5 3.18-2.67 3.24Z" />
      </svg>
    )
  }

  if (key.includes('facebook') || key === 'fb') {
    return (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.24-1.46 1.49-1.46H16.5V4.45c-.26-.04-1.17-.11-2.22-.11-2.2 0-3.7 1.34-3.7 3.8v2.36H8v3h2.58V21h2.92Z" />
      </svg>
    )
  }

  if (key.includes('tiktok')) {
    return (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
      </svg>
    )
  }

  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  )
}

export function Footer({ settings, inert = false }: { settings: SiteSettings; inert?: boolean }) {
  const { t } = useLanguage()
  const socialLinks = Array.isArray(settings.socialLinks) ? settings.socialLinks : DEFAULT_SOCIAL_LINKS
  const activeLegal = settings.legalLinks.filter((item) => item.href)
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage)
  const whatsappLabel = formatWhatsAppDisplay(settings.whatsappNumber) || settings.whatsappNumber
  const addressLines = (settings.officeAddress || SITE_SETTINGS.officeAddress || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <footer inert={inert} className="surface-dark rounded-none bg-[#060911] text-white">
      {/* 1. Top Blue Ribbon + Diagonal Pointer Triangle */}
      <div className="h-10 w-full rounded-none bg-blue sm:h-12" />
      <div className="relative bg-[#060911]">
        <div className="shell relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px right-4 block h-11 w-11 rounded-none bg-blue select-none sm:right-6 sm:h-14 sm:w-14 lg:h-16 lg:w-16"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
          />
        </div>

        {/* 2. Main Dark Section */}
        <div className="shell py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:items-start lg:gap-10">
            {/* Col 1: Reference Display Lockup */}
            <div>
              <Link
                to="/contact"
                className="group inline-flex w-fit flex-col items-start rounded-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span className="inline-block w-fit rounded-none bg-blue px-3 py-1 font-display text-lg leading-tight font-extrabold tracking-[0.04em] text-white uppercase transition-colors group-hover:bg-white group-hover:text-navy sm:text-xl">
                  LET&apos;S
                </span>
                <span className="mt-2 inline-block w-fit rounded-none bg-blue px-4 py-1.5 font-display text-4xl leading-none font-extrabold tracking-[-0.04em] text-white uppercase transition-colors group-hover:bg-white group-hover:text-navy sm:text-5xl lg:text-[54px]">
                  TALK
                </span>
              </Link>
            </div>

            {/* Col 2: About DEXS */}
            <div className="flex flex-col items-start">
              <h2 className="font-display text-base font-extrabold tracking-[-0.01em] text-white uppercase sm:text-lg">
                {t.chrome.footerAboutHeading}
              </h2>
              <p className="mt-3 max-w-[260px] text-sm leading-relaxed text-white/80">
                {settings.tagline}
              </p>
            </div>

            {/* Col 3: Studio Office Address */}
            <div className="flex flex-col items-start">
              <h2 className="font-display text-base font-extrabold tracking-[-0.01em] text-white uppercase sm:text-lg">
                {t.chrome.footerOfficeHeading}
              </h2>
              <address className="mt-3 text-sm leading-relaxed text-white/80 not-italic">
                {addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>

            {/* Col 4: Contact + Social Icon Row */}
            <div className="flex flex-col items-start">
              <h2 className="font-display text-base font-extrabold tracking-[-0.01em] text-white uppercase sm:text-lg">
                {t.chrome.footerContactHeading}
              </h2>
              <div className="mt-3 flex flex-col items-start">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex min-h-9 items-center rounded-none text-sm font-medium text-white/95 transition-colors hover:text-eyebrow-navy"
                >
                  {settings.contactEmail}
                </a>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center rounded-none text-sm font-medium text-white/95 transition-colors hover:text-eyebrow-navy"
                  >
                    {whatsappLabel}
                  </a>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {socialLinks.map((item) =>
                  /^https?:\/\//i.test(item.href) ? (
                    <a
                      key={`${item.label}-${item.href}`}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-none border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue hover:bg-blue"
                    >
                      <SocialIcon label={item.label} />
                    </a>
                  ) : (
                    <Link
                      key={item.label}
                      to="/contact"
                      aria-label={`${item.label} — Connect with Dexs Digital`}
                      title={`${item.label} (Connect via Contact / Admin Settings)`}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-none border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue hover:bg-blue"
                    >
                      <SocialIcon label={item.label} />
                    </Link>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Blue Bar */}
      <div className="w-full rounded-none bg-blue pt-4 pb-28 text-xs font-medium tracking-[0.04em] text-white/95 sm:py-4">
        <div className="shell flex flex-col items-start justify-between gap-2.5 pr-16 sm:flex-row sm:items-center sm:gap-3 sm:pr-20 lg:pr-24">
          <p className="leading-relaxed">
            © {new Date().getFullYear()} {settings.siteName} —{' '}
            {settings.footerCopyrightTagline?.trim() || t.chrome.footerCopyrightTagline}
          </p>

          {activeLegal.length > 0 && (
            <div className="flex shrink-0 flex-wrap items-center gap-5">
              {activeLegal.map((item) =>
                /^https?:\/\//i.test(item.href) ? (
                  <a
                    key={`${item.label}-${item.href}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center rounded-none whitespace-nowrap text-white/95 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={`${item.label}-${item.href}`}
                    to={item.href}
                    className="inline-flex min-h-10 items-center rounded-none whitespace-nowrap text-white/95 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}
