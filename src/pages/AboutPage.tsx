import { useLoaderData, useRouteLoaderData } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { AboutData, SiteSettings } from '@/types'
import { buildWhatsAppUrl, formatWhatsAppDisplay } from '@/utils/whatsapp'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'
import { CtaSection } from '@/components/ui/CtaSection'
import { FeatureList } from '@/components/ui/FeatureList'
import { HeroPicture } from '@/components/ui/HeroPicture'
import { Reveal } from '@/components/ui/Reveal'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SubpageHero } from '@/components/ui/SubpageHero'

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
  const customShowcaseUrl = data.showcaseImageUrl?.trim() || null

  return (
    <>
      <SubpageHero
        pattern="about"
        eyebrow={data.hero.eyebrow || 'ABOUT DEXS DIGITAL'}
        title={data.hero.title}
        text={data.hero.text}
      />

      <section id="about-mvp" className="shell scroll-mt-24 pt-8 pb-16 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          <Reveal className="rounded-3xl bg-ice p-8 sm:p-10">
            <span className="text-xs font-semibold tracking-[0.15em] text-blue">{data.whoWeAre.eyebrow}</span>
            <h2 className="mt-4 font-display text-[clamp(28px,3.2vw,40px)] font-bold text-navy">
              {data.whoWeAre.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate">{data.whoWeAre.text}</p>
          </Reveal>

          <Reveal delay={80} className="rounded-3xl bg-ice p-8 sm:p-10">
            <span className="text-xs font-semibold tracking-[0.15em] text-blue">{data.mission.eyebrow}</span>
            <h2 className="mt-4 font-display text-[clamp(28px,3.2vw,40px)] font-bold text-navy">
              {data.mission.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate">{data.mission.text}</p>
          </Reveal>
        </div>

        <div className="mt-8 aspect-[16/9] w-full overflow-hidden rounded-3xl bg-ice shadow-md sm:aspect-[21/9] lg:mt-10">
          {customShowcaseUrl ? (
            <img
              src={customShowcaseUrl}
              alt={data.showcaseImageAlt?.trim() || 'Dexs Digital creative studio workspace'}
              className="h-full w-full object-cover object-center"
              loading="eager"
            />
          ) : (
            <HeroPicture
              alt={data.showcaseImageAlt?.trim() || 'Dexs Digital creative studio workspace'}
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="h-full w-full object-cover object-[center_52%]"
              loading="eager"
              fetchPriority="auto"
            />
          )}
        </div>
      </section>

      <section className="bg-ice py-16 lg:py-24">
        <div className="shell">
          <SectionTitle eyebrow={data.philosophy.eyebrow} title={data.philosophy.title} />
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {data.philosophy.items.map((item, i) => (
              <Reveal key={item.number} delay={i * 80} className="rounded-3xl bg-white p-7 shadow-xs sm:p-8">
                <span className="inline-flex h-8 w-fit items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                  {item.number}
                </span>
                <h3 className="mt-6 font-display text-2xl font-bold text-navy">{item.title}</h3>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-16 lg:py-24">
        <SectionTitle eyebrow={capHeading.eyebrow} title={capHeading.title} />
        <FeatureList items={data.capabilities} columns={2} />
      </section>

      <section className="shell pb-16 lg:pb-24">
        <div className="rounded-3xl border border-line/60 bg-ice p-8 sm:p-10 lg:p-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex rounded-full bg-soft px-3.5 py-1 text-xs font-semibold tracking-[0.14em] text-blue uppercase">
                DIRECT CONTACT
              </span>
              <h2 className="mt-4 font-display text-[clamp(26px,3vw,36px)] font-bold text-navy">
                Start a direct conversation with our team.
              </h2>
            </div>
            <Button to="/contact" className="shrink-0">
              Open Contact Form <ArrowIcon />
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <a href={`mailto:${siteSettings.contactEmail}`} className="rounded-2xl bg-white p-5 transition hover:shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-blue">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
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
                className="rounded-2xl bg-white p-5 transition hover:shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#15803d]">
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
              <div className="rounded-2xl bg-white p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#15803d]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.75 1.47h.01c6.57 0 11.92-5.34 11.92-11.91 0-3.18-1.24-6.17-3.46-8.43Z" />
                  </svg>
                </div>
                <span className="mt-4 block text-[11px] font-semibold tracking-[0.12em] text-slate uppercase">WHATSAPP</span>
                <p className="mt-1.5 text-sm text-slate">Available via contact inquiry</p>
              </div>
            )}

            <div className="rounded-2xl bg-white p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ice text-navy">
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
        </div>
      </section>

      <CtaSection />
    </>
  )
}
