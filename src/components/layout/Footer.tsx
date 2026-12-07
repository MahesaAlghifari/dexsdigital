import { Link } from 'react-router'
import type { SiteSettings } from '@/types'
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '@/utils/whatsapp'

export function Footer({ settings, inert = false }: { settings: SiteSettings; inert?: boolean }) {
  const activeSocial = settings.socialLinks.filter((item) => item.href)
  const activeLegal = settings.legalLinks.filter((item) => item.href)
  const [brandMain, ...brandRest] = settings.siteName.split(' ')
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage)

  return (
    <footer inert={inert} className="surface-dark bg-blue pt-12 pb-20 text-white sm:pb-8 lg:pt-16">
      <div className="shell">
        <div className="grid grid-cols-1 gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-[2fr_repeat(3,1fr)] lg:gap-12 lg:pb-14">
          <div className="flex flex-col gap-0.5 text-[13px] text-white/90">
            <div className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap font-display text-lg leading-none font-extrabold tracking-[-0.04em] text-white">
              {brandMain} {brandRest.length > 0 && <span className="font-semibold text-eyebrow-light">{brandRest.join(' ')}</span>}
            </div>
            <p className="mt-2.5 max-w-[320px]">{settings.tagline}</p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:contents lg:contents">
            <div className="flex flex-col gap-0.5 text-[13px] text-white/90">
              <b className="mb-1.5 font-semibold text-white">Services</b>
              {settings.footerServices.map((item) => (
                <Link key={item.to} to={item.to} className="inline-flex min-h-10 items-center hover:text-white">
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-0.5 text-[13px] text-white/90">
              <b className="mb-1.5 font-semibold text-white">Company</b>
              {settings.footerCompany.map((item) => (
                <Link key={item.to} to={item.to} className="inline-flex min-h-10 items-center hover:text-white">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-0.5 text-[13px] text-white/90">
            <b className="mb-1.5 font-semibold text-white">Connect</b>
            <a href={`mailto:${settings.contactEmail}`} className="inline-flex min-h-10 items-center gap-2.5 hover:text-white">
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <span>{settings.contactEmail}</span>
            </a>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2.5 hover:text-white"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Zm-8.46 18.32h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
                </svg>
                <span>{formatWhatsAppDisplay(settings.whatsappNumber) || settings.whatsappNumber}</span>
              </a>
            )}
            {activeSocial.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-white/25 pt-4 text-xs tracking-[0.08em] text-white/86 sm:flex-row sm:items-center sm:pr-16">
          <span>
            © {new Date().getFullYear()} {settings.siteName}
          </span>
          {activeLegal.length > 0 && (
            <span className="flex flex-wrap gap-5">
              {activeLegal.map((item) =>
                /^https?:\/\//i.test(item.href) ? (
                  <a
                    key={`${item.label}-${item.href}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center hover:text-white"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={`${item.label}-${item.href}`}
                    to={item.href}
                    className="inline-flex min-h-10 items-center hover:text-white"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}
