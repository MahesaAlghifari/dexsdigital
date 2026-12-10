import { ABOUT_DATA } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import {
  HOME_CLIENT_LOGOS_DEFAULT,
  HOME_DATA,
  HOME_PILLARS_DEFAULT,
  SERVICES_OVERVIEW,
} from '@/data/services'
import { INSIGHTS_PAGE_DEFAULT, SITE_SETTINGS, WORK_PAGE_DEFAULT } from '@/data/site'
import { hasSupabase, supabase } from '@/lib/supabase'
import type {
  AboutData,
  ContactData,
  HomeData,
  InsightsPageData,
  NavItem,
  ServicesOverviewData,
  SiteSettings,
  SocialLink,
  WorkPageData,
} from '@/types'
import {
  normalizeAboutCapabilities,
  normalizeAboutPhilosophy,
  normalizeAboutTeamMembers,
  normalizeClientLogos,
  normalizeHomeAboutBanner,
  normalizeHomePillars,
  normalizeServicesData,
  normalizeSocialLinks,
  normalizeWhatsappNumberValue,
  OFFICIAL_CONTACT_EMAIL,
} from '@/utils/contentNormalization'

function asArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback
}

async function getPageContent<T>(slug: string, fallback: T): Promise<T> {
  if (hasSupabase() && supabase) {
    const { data, error } = await supabase
      .from('page_contents')
      .select('data')
      .eq('slug', slug)
      .maybeSingle()

    if (!error && data?.data && typeof data.data === 'object') {
      return data.data as unknown as T
    }
  }
  return fallback
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (hasSupabase() && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()

    if (!error && data) {
      return {
        siteName: data.site_name || SITE_SETTINGS.siteName,
        tagline: data.tagline || SITE_SETTINGS.tagline,
        officeAddress:
          (data.office_address ?? '').trim() || SITE_SETTINGS.officeAddress,
        footerCopyrightTagline:
          (data.footer_copyright_tagline ?? '').trim() || SITE_SETTINGS.footerCopyrightTagline,
        headerCtaLabel:
          (data.header_cta_label ?? '').trim() || SITE_SETTINGS.headerCtaLabel,
        contactEmail:
          !data.contact_email || data.contact_email.trim().toLowerCase() === 'hello@dexsdigital.com'
            ? OFFICIAL_CONTACT_EMAIL
            : data.contact_email,
        leadNotifyEmail: (data.lead_notify_email ?? '').trim(),
        whatsappNumber: normalizeWhatsappNumberValue(data.whatsapp_number),
        whatsappMessage: data.whatsapp_message ?? SITE_SETTINGS.whatsappMessage ?? '',
        responseTimeText: data.response_time_text || SITE_SETTINGS.responseTimeText,
        copyrightStartYear: data.copyright_start_year ?? SITE_SETTINGS.copyrightStartYear,
        workDisclaimer: data.work_disclaimer,
        robotsIndex: data.robots_index,
        navLinks: asArray<NavItem>(data.nav_links, SITE_SETTINGS.navLinks),
        footerServices: asArray<NavItem>(data.footer_services, SITE_SETTINGS.footerServices),
        footerCompany: asArray<NavItem>(data.footer_company, SITE_SETTINGS.footerCompany),
        socialLinks: normalizeSocialLinks(asArray<SocialLink>(data.social_links, SITE_SETTINGS.socialLinks)),
        legalLinks: asArray<SocialLink>(data.legal_links, SITE_SETTINGS.legalLinks),
      }
    }
  }
  return SITE_SETTINGS
}

export async function getHomeData(): Promise<HomeData> {
  const data = await getPageContent('home', HOME_DATA)
  return {
    ...data,
    pillars: normalizeHomePillars(data.pillars, HOME_PILLARS_DEFAULT),
    clientLogos: normalizeClientLogos(data.clientLogos, HOME_CLIENT_LOGOS_DEFAULT),
    testimonials: [normalizeHomeAboutBanner(data.testimonials)],
  }
}

export async function getServicesOverview(): Promise<ServicesOverviewData> {
  const data = await getPageContent('services', SERVICES_OVERVIEW)
  return normalizeServicesData(data, SERVICES_OVERVIEW)
}

export async function getAboutData(): Promise<AboutData> {
  const data = await getPageContent('about', ABOUT_DATA)
  const aboutOpts = { aboutManaged: Boolean(data.aboutManaged) }
  return {
    ...data,
    philosophy: normalizeAboutPhilosophy(data.philosophy, ABOUT_DATA.philosophy, aboutOpts),
    capabilities: normalizeAboutCapabilities(data.capabilities, ABOUT_DATA.capabilities, aboutOpts),
    teamMembers: normalizeAboutTeamMembers(data.teamMembers, ABOUT_DATA.teamMembers ?? [], aboutOpts),
  }
}

export async function getContactData(): Promise<ContactData> {
  const data = await getPageContent('contact', CONTACT_DATA)
  const rawEmail = data.side?.email?.trim().toLowerCase()
  const rawOptions = Array.isArray(data.serviceOptions) ? data.serviceOptions : CONTACT_DATA.serviceOptions
  const filteredOptions = rawOptions.filter((opt) => opt.trim().toLowerCase() !== 'both services')
  return {
    ...data,
    side: {
      ...data.side,
      email: !rawEmail || rawEmail === 'hello@dexsdigital.com' ? OFFICIAL_CONTACT_EMAIL : data.side.email,
    },
    serviceOptions: filteredOptions.length > 0 ? filteredOptions : CONTACT_DATA.serviceOptions,
  }
}

export async function getWorkPageData(): Promise<WorkPageData> {
  const data = await getPageContent('work', WORK_PAGE_DEFAULT)
  return {
    hero: {
      eyebrow: data.hero?.eyebrow?.trim() || WORK_PAGE_DEFAULT.hero.eyebrow,
      title: data.hero?.title?.trim() || WORK_PAGE_DEFAULT.hero.title,
      text: data.hero?.text?.trim() || WORK_PAGE_DEFAULT.hero.text,
    },
    ctaTitle: data.ctaTitle?.trim() || WORK_PAGE_DEFAULT.ctaTitle,
  }
}

export async function getInsightsPageData(): Promise<InsightsPageData> {
  const data = await getPageContent('insights', INSIGHTS_PAGE_DEFAULT)
  return {
    hero: {
      eyebrow: data.hero?.eyebrow?.trim() || INSIGHTS_PAGE_DEFAULT.hero.eyebrow,
      title: data.hero?.title?.trim() || INSIGHTS_PAGE_DEFAULT.hero.title,
      text: data.hero?.text?.trim() || INSIGHTS_PAGE_DEFAULT.hero.text,
    },
    ctaTitle: data.ctaTitle?.trim() || INSIGHTS_PAGE_DEFAULT.ctaTitle,
  }
}
