import { ABOUT_DATA } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import { HOME_DATA, HOME_PILLARS_DEFAULT, SERVICES_OVERVIEW } from '@/data/services'
import { SITE_SETTINGS } from '@/data/site'
import { hasSupabase, supabase } from '@/lib/supabase'
import type {
  AboutData,
  ContactData,
  HomeData,
  NavItem,
  ServicesOverviewData,
  SiteSettings,
  SocialLink,
} from '@/types'
import {
  normalizeAboutCapabilities,
  normalizeFounderRole,
  normalizeHomePillars,
  OFFICIAL_CONTACT_EMAIL,
  OFFICIAL_WHATSAPP_NUMBER,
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
          ((data as Record<string, unknown>).office_address as string | undefined) ||
          SITE_SETTINGS.officeAddress,
        contactEmail:
          !data.contact_email || data.contact_email.trim().toLowerCase() === 'hello@dexsdigital.com'
            ? OFFICIAL_CONTACT_EMAIL
            : data.contact_email,
        whatsappNumber:
          !data.whatsapp_number || data.whatsapp_number.trim() === '6281200000000'
            ? OFFICIAL_WHATSAPP_NUMBER
            : data.whatsapp_number,
        whatsappMessage: data.whatsapp_message ?? SITE_SETTINGS.whatsappMessage ?? '',
        responseTimeText: data.response_time_text || SITE_SETTINGS.responseTimeText,
        copyrightStartYear: data.copyright_start_year ?? SITE_SETTINGS.copyrightStartYear,
        workDisclaimer: data.work_disclaimer,
        robotsIndex: data.robots_index,
        navLinks: asArray<NavItem>(data.nav_links, SITE_SETTINGS.navLinks),
        footerServices: asArray<NavItem>(data.footer_services, SITE_SETTINGS.footerServices),
        footerCompany: asArray<NavItem>(data.footer_company, SITE_SETTINGS.footerCompany),
        socialLinks: asArray<SocialLink>(data.social_links, SITE_SETTINGS.socialLinks),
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
  }
}

export async function getServicesOverview(): Promise<ServicesOverviewData> {
  return getPageContent('services', SERVICES_OVERVIEW)
}

export async function getAboutData(): Promise<AboutData> {
  const data = await getPageContent('about', ABOUT_DATA)
  return {
    ...data,
    capabilities: normalizeAboutCapabilities(data.capabilities, ABOUT_DATA.capabilities),
    teamMembers: (data.teamMembers && data.teamMembers.length > 0 ? data.teamMembers : ABOUT_DATA.teamMembers)?.map(
      (member) => ({
        ...member,
        role: normalizeFounderRole(member.role),
      }),
    ),
  }
}

export async function getContactData(): Promise<ContactData> {
  const data = await getPageContent('contact', CONTACT_DATA)
  const rawEmail = data.side?.email?.trim().toLowerCase()
  return {
    ...data,
    side: {
      ...data.side,
      email: !rawEmail || rawEmail === 'hello@dexsdigital.com' ? OFFICIAL_CONTACT_EMAIL : data.side.email,
    },
  }
}
