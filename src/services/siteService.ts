import { ABOUT_DATA } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import { HOME_DATA, SERVICES_OVERVIEW } from '@/data/services'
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
        contactEmail: data.contact_email || SITE_SETTINGS.contactEmail,
        whatsappNumber: data.whatsapp_number ?? SITE_SETTINGS.whatsappNumber ?? '',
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
  return getPageContent('home', HOME_DATA)
}

export async function getServicesOverview(): Promise<ServicesOverviewData> {
  return getPageContent('services', SERVICES_OVERVIEW)
}

export async function getAboutData(): Promise<AboutData> {
  return getPageContent('about', ABOUT_DATA)
}

export async function getContactData(): Promise<ContactData> {
  return getPageContent('contact', CONTACT_DATA)
}
