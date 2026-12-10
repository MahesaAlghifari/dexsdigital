import type { InsightsPageData, SiteSettings, WorkPageData } from '@/types'

export const WORK_PAGE_DEFAULT: WorkPageData = {
  hero: {
    eyebrow: 'OUR WORK',
    title: 'All our project work. Built for real results.',
    text: 'Focused websites and performance campaigns engineered for measurable results.',
  },
  ctaTitle: 'Your next digital advantage starts here.',
}

export const INSIGHTS_PAGE_DEFAULT: InsightsPageData = {
  hero: {
    eyebrow: 'INSIGHTS',
    title: 'Perspectives on digital growth.',
    text: 'Clear thinking on websites, advertising, conversion, and the systems that connect them.',
  },
  ctaTitle: 'Better questions lead to better growth.',
}

export const SITE_SETTINGS: SiteSettings = {
  siteName: 'DEXS DIGITAL',
  tagline:
    'A Digital Marketing, Web & Creative Agency helping brands scale high-quality leads, sales, and long-term brand growth through strategy, creative content, and data-driven advertising.',
  officeAddress: 'Kabupaten Bogor\nJawa Barat 16710\nIndonesia',
  footerCopyrightTagline: 'Advertise Digital Choice.',
  headerCtaLabel: "Let's Talk",
  contactEmail: 'dexsinfo@dexsdigital.com',
  leadNotifyEmail: '',
  whatsappNumber: '6285117625851',
  whatsappMessage: 'Hello Dexs Digital, I would like to discuss a project.',
  responseTimeText: 'Within 1x24 hours.',
  copyrightStartYear: 2025,
  navLinks: [
    { label: 'Services', to: '/services' },
    { label: 'Work', to: '/work' },
    { label: 'About', to: '/about' },
    { label: 'Insights', to: '/insights' },
  ],
  footerServices: [
    { label: 'Web Development', to: '/services#web-development' },
    { label: 'Performance Marketing', to: '/services#performance-marketing' },
    { label: 'All Services', to: '/services' },
  ],
  footerCompany: [
    { label: 'Work', to: '/work' },
    { label: 'About', to: '/about' },
    { label: 'Insights', to: '/insights' },
  ],
  socialLinks: [
    { label: 'Instagram', href: '' },
    { label: 'Threads', href: '' },
    { label: 'LinkedIn', href: '' },
    { label: 'TikTok', href: '' },
    { label: 'Facebook', href: '' },
  ],
  legalLinks: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
  ],
}
