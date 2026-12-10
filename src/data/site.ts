import type { SiteSettings } from '@/types'

export const SITE_SETTINGS: SiteSettings = {
  siteName: 'DEXS DIGITAL',
  tagline:
    'A Digital Marketing, Web & Creative Agency helping brands scale high-quality leads, sales, and long-term brand growth through strategy, creative content, and data-driven advertising.',
  officeAddress: 'Kabupaten Bogor\nJawa Barat 16710\nIndonesia',
  contactEmail: 'dexsinfo@dexsdigital.com',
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
