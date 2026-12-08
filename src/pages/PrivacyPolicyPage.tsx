import { Link, useRouteLoaderData } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { SiteSettings } from '@/types'
import { SubpageHero } from '@/components/ui/SubpageHero'

const POLICY_SECTIONS = [
  {
    number: '01',
    title: 'Information We Collect',
    body: 'When you submit a project inquiry through our Contact form, we collect your Full Name, Business Email, Phone / WhatsApp Number, Company Name, selected Service Required, and Project Details.',
  },
  {
    number: '02',
    title: 'How We Use Your Data',
    body: 'We use your submitted details strictly to review your request, prepare tailored project consultations or proposals, and communicate directly with you via Email or WhatsApp.',
  },
  {
    number: '03',
    title: 'Data Storage & Third Parties',
    body: 'Inquiry records are stored in access-controlled cloud infrastructure (Supabase with Row Level Security) restricted to authorized Dexs Digital administrators. We never sell, rent, or share your contact data with third-party marketers.',
  },
  {
    number: '04',
    title: 'Your Rights & Data Removal',
    body: 'You may request access to, correction of, or permanent deletion of your inquiry data at any time by contacting our team directly via email.',
  },
]

export default function PrivacyPolicyPage() {
  usePageMeta('Privacy Policy | Dexs Digital', 'How Dexs Digital collects, uses, and protects inquiry data.')
  const siteSettings = (useRouteLoaderData('root') as SiteSettings | undefined) ?? SITE_SETTINGS

  return (
    <>
      <SubpageHero
        pattern="about"
        eyebrow="LEGAL"
        title="Privacy Policy"
        text="How Dexs Digital collects, uses, and safeguards your business contact information."
      />

      <section className="shell max-w-[900px] py-16 lg:py-24">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 text-xs text-slate">
          <span>Last updated: December 6, 2026</span>
          <Link to="/terms" className="font-semibold text-blue hover:underline">
            Read Terms &amp; Conditions →
          </Link>
        </div>

        <div className="space-y-5">
          {POLICY_SECTIONS.map((section) => (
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
          <p className="text-xs font-semibold tracking-[0.14em] text-eyebrow-light uppercase">PRIVACY CONTACT</p>
          <h2 className="mt-3 font-display text-2xl font-bold">Questions about your data?</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
            Reach us anytime to request data access, updates, or removal. Typical response time:{' '}
            {siteSettings.responseTimeText}
          </p>
          <a
            href={`mailto:${siteSettings.contactEmail}?subject=Privacy%20Inquiry`}
            className="mt-5 inline-flex min-h-11 items-center rounded-none bg-blue px-6 text-xs font-semibold text-white transition hover:bg-blue-hover"
          >
            {siteSettings.contactEmail}
          </a>
        </div>
      </section>
    </>
  )
}
