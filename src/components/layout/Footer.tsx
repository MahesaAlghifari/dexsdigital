import { Link } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import type { SiteSettings } from '@/types'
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

  if (key.includes('facebook')) {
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

function MailIcon() {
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
      <rect x="2" y="4" width="20" height="16" />
      <path d="m2 6 10 7 10-7" />
    </svg>
  )
}

function WhatsAppSquareIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Zm-8.46 18.32h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  )
}

export function Footer({ settings, inert = false }: { settings: SiteSettings; inert?: boolean }) {
  const activeSocial = settings.socialLinks.filter((item) => item.href)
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
        <div className="shell py-14 lg:py-20">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:items-start lg:gap-10">
            {/* Col 1: Reference Display Lockup */}
            <div>
              <Link
                to="/contact"
                className="group inline-flex w-fit flex-col items-start rounded-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span className="inline-block w-fit rounded-none bg-blue px-3 py-1 font-display text-lg leading-tight font-extrabold tracking-[0.04em] text-white uppercase transition-colors group-hover:bg-white group-hover:text-navy sm:text-xl">
                  COME SAY
                </span>
                <span className="mt-2 inline-block w-fit rounded-none bg-blue px-4 py-1.5 font-display text-4xl leading-none font-extrabold tracking-[-0.04em] text-white uppercase transition-colors group-hover:bg-white group-hover:text-navy sm:text-5xl lg:text-[54px]">
                  HELLO
                </span>
              </Link>
            </div>

            {/* Col 2: About DEXS */}
            <div className="flex flex-col items-start">
              <h2 className="font-display text-base font-extrabold tracking-[-0.01em] text-white uppercase sm:text-lg">
                ABOUT DEXS
              </h2>
              <p className="mt-3 max-w-[260px] text-sm leading-relaxed text-white/80">
                {settings.tagline}
              </p>
            </div>

            {/* Col 3: Studio Office Address */}
            <div className="flex flex-col items-start">
              <h2 className="font-display text-base font-extrabold tracking-[-0.01em] text-white uppercase sm:text-lg">
                STUDIO OFFICE
              </h2>
              <address className="mt-3 text-sm leading-relaxed text-white/80 not-italic">
                {addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>

            {/* Col 4: Direct Contact + Social Icon Row */}
            <div className="flex flex-col items-start">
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

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {activeSocial.length > 0 ? (
                  activeSocial.map((item) => (
                    <a
                      key={`${item.label}-${item.href}`}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-none border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue hover:bg-blue"
                    >
                      <SocialIcon label={item.label} />
                    </a>
                  ))
                ) : (
                  <>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      aria-label={`Email ${settings.contactEmail}`}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-none border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue hover:bg-blue"
                    >
                      <MailIcon />
                    </a>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${whatsappLabel}`}
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-none border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue hover:bg-blue"
                      >
                        <WhatsAppSquareIcon />
                      </a>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Blue Bar */}
      <div className="w-full rounded-none bg-blue pt-4 pb-24 text-xs font-medium tracking-[0.04em] text-white/95 sm:py-4">
        <div className="shell flex flex-col items-start justify-between gap-3 pr-14 sm:flex-row sm:items-center sm:pr-20 lg:pr-24">
          <p className="leading-relaxed">
            © {new Date().getFullYear()} {settings.siteName} — Digital Growth Partner.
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
