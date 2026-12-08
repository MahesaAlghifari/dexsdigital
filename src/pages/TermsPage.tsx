import { Link, useRouteLoaderData } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { SiteSettings } from '@/types'
import { SubpageHero } from '@/components/ui/SubpageHero'

const TERMS_SECTIONS = [
  {
    number: '01',
    title: 'Scope of Services',
    body: 'Dexs Digital provides Web Development and Performance Marketing services. Specific deliverables, timelines, ad spend budgets, and pricing are defined in approved written proposals or client agreements.',
  },
  {
    number: '02',
    title: 'Project Estimates & Client Collaboration',
    body: 'Delivery timelines rely on timely access to required assets, feedback rounds, and technical credentials. Scope changes requested after milestone sign-off are quoted and scheduled separately.',
  },
  {
    number: '03',
    title: 'Intellectual Property & Deliverables',
    body: 'Upon full settlement of agreed project fees, ownership and usage rights for agreed final website deliverables transfer to the client. Dexs Digital retains ownership of pre-existing tools, internal starter utilities, and portfolio showcase rights unless restricted by a written NDA.',
  },
  {
    number: '04',
    title: 'Showcase & Concept Case Studies',
    body: 'Case studies, illustrative visuals, and sample metrics displayed on this website demonstrate our engineering quality, campaign structure, and user-experience standards.',
  },
  {
    number: '05',
    title: 'Limitation of Liability',
    body: 'All strategy, engineering, and campaign management services are executed with professional care. Third-party ad platform policies, external API downtime, and downstream sales conversions remain subject to market and operational factors beyond our direct control.',
  },
]

export default function TermsPage() {
  usePageMeta('Terms & Conditions | Dexs Digital', 'Terms governing website usage and engagements with Dexs Digital.')
  const siteSettings = (useRouteLoaderData('root') as SiteSettings | undefined) ?? SITE_SETTINGS

  return (
    <>
      <SubpageHero
        pattern="about"
        eyebrow="LEGAL"
        title="Terms & Conditions"
        text="Clear terms governing website usage, project scopes, intellectual property, and client collaboration."
      />

      <section className="shell max-w-[900px] py-16 lg:py-24">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 text-xs text-slate">
          <span>Last updated: December 6, 2026</span>
          <Link to="/privacy-policy" className="font-semibold text-blue hover:underline">
            Read Privacy Policy →
          </Link>
        </div>

        <div className="space-y-5">
          {TERMS_SECTIONS.map((section) => (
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
          <p className="text-xs font-semibold tracking-[0.14em] text-eyebrow-light uppercase">LEGAL INQUIRIES</p>
          <h2 className="mt-3 font-display text-2xl font-bold">Need clarification on these terms?</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
            Contact our studio team directly prior to starting your project or submitting an inquiry.
          </p>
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
