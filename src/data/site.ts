import type { SiteSettings } from '@/types'

export const SITE_SETTINGS: SiteSettings = {
  siteName: 'DEXS DIGITAL',
  tagline: 'A digital growth partner combining strategy, design, and performance for ambitious businesses.',
  contactEmail: 'hello@dexsdigital.com',
  whatsappNumber: '6281200000000',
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
    { label: 'LinkedIn', href: '' },
    { label: 'Instagram', href: '' },
  ],
  legalLinks: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
  ],
}
