import { Link, useRouteLoaderData } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useLanguage } from '@/i18n'
import type { SiteSettings } from '@/types'
import { SubpageHero } from '@/components/ui/SubpageHero'

export default function TermsPage() {
  const { t } = useLanguage()
  usePageMeta(t.meta.terms.title, t.meta.terms.description)
  const siteSettings = (useRouteLoaderData('root') as SiteSettings | undefined) ?? SITE_SETTINGS

  return (
    <>
      <SubpageHero
        pattern="about"
        eyebrow={t.legal.eyebrow}
        title={t.legal.termsTitle}
        text={t.legal.termsText}
      />

      <section className="shell max-w-[900px] py-16 lg:py-24">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 text-xs text-slate">
          <span>{t.legal.lastUpdated}</span>
          <Link to="/privacy-policy" className="font-semibold text-blue hover:underline">
            {t.legal.readPrivacyLink}
          </Link>
        </div>

        <div className="space-y-5">
          {t.legal.termsSections.map((section) => (
            <article key={section.number} className="rounded-none border border-line/60 bg-ice/75 p-7 sm:p-9">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none bg-soft font-display text-xs font-bold text-blue">
                  {section.number}
                </span>
                <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">{section.title}</h2>
              </div>
              <p className="mt-4 text-base leading-relaxed text-slate">{section.body}</p>
            </article>
          ))}
        </div>

        <div className="surface-dark mt-10 rounded-none bg-navy p-8 text-white sm:p-10">
          <p className="text-xs font-semibold tracking-[0.14em] text-eyebrow-light uppercase">
            {t.legal.legalInquiriesEyebrow}
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold">{t.legal.legalInquiriesTitle}</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">{t.legal.legalInquiriesBody}</p>
          <a
            href={`mailto:${siteSettings.contactEmail}?subject=Terms%20Inquiry`}
            className="mt-5 inline-flex min-h-11 items-center rounded-none bg-blue px-6 text-xs font-semibold text-white transition hover:bg-blue-hover"
          >
            {siteSettings.contactEmail}
          </a>
        </div>
      </section>
    </>
  )
}
