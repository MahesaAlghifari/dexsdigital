import type { ReactElement } from 'react'
import type { ProjectStackKey } from '@/types'

export type StackGroup = 'language' | 'framework' | 'backend' | 'design' | 'ads' | 'analytics'

export interface StackItemDefinition {
  key: ProjectStackKey
  label: string
  group: StackGroup
  accent: string
}

export const STACK_GROUP_LABELS: Record<StackGroup, string> = {
  language: 'Programming & Markup',
  framework: 'Frameworks & Libraries',
  backend: 'Backend, Database & Hosting',
  design: 'Design & Prototyping',
  ads: 'Paid Media Channels',
  analytics: 'Analytics, Tracking & CRM',
}

export const STACK_ITEMS: readonly StackItemDefinition[] = [
  // Programming & Markup (12)
  { key: 'typescript', label: 'TypeScript', group: 'language', accent: '#3178C6' },
  { key: 'javascript', label: 'JavaScript', group: 'language', accent: '#C49B0E' },
  { key: 'html5', label: 'HTML5', group: 'language', accent: '#E34F26' },
  { key: 'css3', label: 'CSS3', group: 'language', accent: '#1572B6' },
  { key: 'php', label: 'PHP', group: 'language', accent: '#777BB4' },
  { key: 'python', label: 'Python', group: 'language', accent: '#3776AB' },
  { key: 'sql', label: 'SQL', group: 'language', accent: '#00618A' },
  { key: 'go', label: 'Go', group: 'language', accent: '#00ADD8' },
  { key: 'rust', label: 'Rust', group: 'language', accent: '#C84B11' },
  { key: 'java', label: 'Java', group: 'language', accent: '#E76F00' },
  { key: 'csharp', label: 'C#', group: 'language', accent: '#512BD4' },
  { key: 'sass', label: 'Sass', group: 'language', accent: '#CC6699' },
  // Frameworks & Libraries (15)
  { key: 'react', label: 'React', group: 'framework', accent: '#087EA4' },
  { key: 'nextjs', label: 'Next.js', group: 'framework', accent: '#111827' },
  { key: 'tailwindcss', label: 'Tailwind CSS', group: 'framework', accent: '#0284C7' },
  { key: 'vite', label: 'Vite', group: 'framework', accent: '#646CFF' },
  { key: 'laravel', label: 'Laravel', group: 'framework', accent: '#FF2D20' },
  { key: 'wordpress', label: 'WordPress', group: 'framework', accent: '#21759B' },
  { key: 'prisma', label: 'Prisma', group: 'framework', accent: '#2D3748' },
  { key: 'vuejs', label: 'Vue.js', group: 'framework', accent: '#42B883' },
  { key: 'nuxtjs', label: 'Nuxt.js', group: 'framework', accent: '#00DC82' },
  { key: 'svelte', label: 'Svelte', group: 'framework', accent: '#FF3E00' },
  { key: 'astro', label: 'Astro', group: 'framework', accent: '#BC52EE' },
  { key: 'express', label: 'Express', group: 'framework', accent: '#1F2937' },
  { key: 'nestjs', label: 'NestJS', group: 'framework', accent: '#E0234E' },
  { key: 'django', label: 'Django', group: 'framework', accent: '#092E20' },
  { key: 'shopify', label: 'Shopify', group: 'framework', accent: '#5E8E3E' },
  // Backend, Database & Hosting (13)
  { key: 'nodejs', label: 'Node.js', group: 'backend', accent: '#339933' },
  { key: 'supabase', label: 'Supabase', group: 'backend', accent: '#1F9D68' },
  { key: 'postgresql', label: 'PostgreSQL', group: 'backend', accent: '#336791' },
  { key: 'vercel', label: 'Vercel', group: 'backend', accent: '#111827' },
  { key: 'git', label: 'Git', group: 'backend', accent: '#F05032' },
  { key: 'mysql', label: 'MySQL', group: 'backend', accent: '#00758F' },
  { key: 'mongodb', label: 'MongoDB', group: 'backend', accent: '#13AA52' },
  { key: 'redis', label: 'Redis', group: 'backend', accent: '#DC382D' },
  { key: 'firebase', label: 'Firebase', group: 'backend', accent: '#F57C00' },
  { key: 'cloudflare', label: 'Cloudflare', group: 'backend', accent: '#F38020' },
  { key: 'docker', label: 'Docker', group: 'backend', accent: '#2496ED' },
  { key: 'aws', label: 'AWS', group: 'backend', accent: '#FF9900' },
  { key: 'netlify', label: 'Netlify', group: 'backend', accent: '#00C7B7' },
  // Design & Prototyping (8)
  { key: 'figma', label: 'Figma', group: 'design', accent: '#A259FF' },
  { key: 'framer', label: 'Framer', group: 'design', accent: '#0055FF' },
  { key: 'webflow', label: 'Webflow', group: 'design', accent: '#146EF5' },
  { key: 'sketch', label: 'Sketch', group: 'design', accent: '#F7B500' },
  { key: 'adobe-xd', label: 'Adobe XD', group: 'design', accent: '#FF61F6' },
  { key: 'photoshop', label: 'Photoshop', group: 'design', accent: '#31A8FF' },
  { key: 'illustrator', label: 'Illustrator', group: 'design', accent: '#FF9A00' },
  { key: 'canva', label: 'Canva', group: 'design', accent: '#00C4CC' },
  // Paid Media Channels (7)
  { key: 'meta-ads', label: 'Meta Ads', group: 'ads', accent: '#0064E0' },
  { key: 'google-ads', label: 'Google Ads', group: 'ads', accent: '#1A73E8' },
  { key: 'tiktok-ads', label: 'TikTok Ads', group: 'ads', accent: '#111827' },
  { key: 'youtube-ads', label: 'YouTube Ads', group: 'ads', accent: '#FF0000' },
  { key: 'linkedin-ads', label: 'LinkedIn Ads', group: 'ads', accent: '#0A66C2' },
  { key: 'pinterest-ads', label: 'Pinterest Ads', group: 'ads', accent: '#E60023' },
  { key: 'shopee-ads', label: 'Shopee Ads', group: 'ads', accent: '#EE4D2D' },
  // Analytics, Tracking & CRM (10)
  { key: 'ga4', label: 'Google Analytics 4', group: 'analytics', accent: '#E37400' },
  { key: 'gtm', label: 'Google Tag Manager', group: 'analytics', accent: '#246FDB' },
  { key: 'looker-studio', label: 'Looker Studio', group: 'analytics', accent: '#4285F4' },
  { key: 'hubspot', label: 'HubSpot', group: 'analytics', accent: '#FF7A59' },
  { key: 'hotjar', label: 'Hotjar', group: 'analytics', accent: '#FF3C00' },
  { key: 'semrush', label: 'SEMrush', group: 'analytics', accent: '#FF642D' },
  { key: 'ahrefs', label: 'Ahrefs', group: 'analytics', accent: '#1464FF' },
  { key: 'klaviyo', label: 'Klaviyo', group: 'analytics', accent: '#111827' },
  { key: 'mailchimp', label: 'Mailchimp', group: 'analytics', accent: '#D4A100' },
  { key: 'mixpanel', label: 'Mixpanel', group: 'analytics', accent: '#7856FF' },
] as const

const STACK_MAP = new Map<string, StackItemDefinition>(STACK_ITEMS.map((item) => [item.key, item]))

export function getStackItem(key: string): StackItemDefinition | null {
  return STACK_MAP.get(key) ?? null
}

function renderStackIcon(key: ProjectStackKey, accent: string, className: string): ReactElement {
  const shared = {
    viewBox: '0 0 24 24',
    className,
    fill: 'none',
    'aria-hidden': true as const,
  }

  switch (key) {
    case 'react':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.6">
          <circle cx="12" cy="12" r="2.2" fill={accent} stroke="none" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      )
    case 'typescript':
      return (
        <svg {...shared}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill={accent} />
          <path d="M6.5 11.5h5M9 11.5v6.2M17.8 12.6c-.5-.6-1.2-.9-2-.9-1.1 0-1.9.6-1.9 1.5 0 1 .9 1.3 2.1 1.7 1.1.3 1.9.7 1.9 1.7 0 1.1-.9 1.7-2.2 1.7-.9 0-1.8-.3-2.4-1" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'javascript':
      return (
        <svg {...shared}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#F7DF1E" />
          <path d="M11 11.5v4.8c0 1.2-.6 1.9-1.7 1.9-.7 0-1.2-.3-1.6-.8M18.2 12.7c-.5-.6-1.1-.9-1.9-.9-1 0-1.7.5-1.7 1.4 0 .9.8 1.2 1.9 1.6 1 .3 1.8.7 1.8 1.7 0 1-.8 1.7-2 1.7-.9 0-1.7-.4-2.2-1" stroke="#111827" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'tailwindcss':
      return (
        <svg {...shared} fill={accent}>
          <path d="M12 6.5c-2.6 0-4.2 1.3-4.8 3.9 1-1.3 2.1-1.8 3.4-1.5.7.2 1.3.7 1.9 1.3 1 1 2.1 2.1 4.5 2.1 2.6 0 4.2-1.3 4.8-3.9-1 1.3-2.1 1.8-3.4 1.5-.7-.2-1.3-.7-1.9-1.3-1-1-2.1-2.1-4.5-2.1Zm-5 6.8c-2.6 0-4.2 1.3-4.8 3.9 1-1.3 2.1-1.8 3.4-1.5.7.2 1.3.7 1.9 1.3 1 1 2.1 2.1 4.5 2.1 2.6 0 4.2-1.3 4.8-3.9-1 1.3-2.1 1.8-3.4 1.5-.7-.2-1.3-.7-1.9-1.3-1-1-2.1-2.1-4.5-2.1Z" />
        </svg>
      )
    case 'nextjs':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9.5" fill={accent} />
          <path d="M8.5 16V8l7.8 10M15.5 8v4.5" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'vite':
      return (
        <svg {...shared}>
          <path d="M20.5 4.8 12.4 19.6a.6.6 0 0 1-1 0L3.5 4.8a.6.6 0 0 1 .6-.9l7.9 1.4 7.9-1.4a.6.6 0 0 1 .6.9Z" fill="#FFD02F" stroke={accent} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M14.5 4.5 10.6 11l2.7.5-1.3 4.5 4-5.4-2.5-.4 1-5.7Z" fill={accent} />
        </svg>
      )
    case 'nodejs':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.8">
          <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z" fill="#EBF7EC" strokeLinejoin="round" />
          <path d="M9.2 14.5V9.5l5.6 5V9.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'supabase':
      return (
        <svg {...shared}>
          <path d="M13.3 20.4c-.5.6-1.5.2-1.5-.6v-6.3h7.6c1 0 1.6 1.2.9 2l-7 4.9Zm-2.6-16.8c.5-.6 1.5-.2 1.5.6v6.3H4.6c-1 0-1.6-1.2-.9-2l7-4.9Z" fill={accent} />
        </svg>
      )
    case 'postgresql':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.7">
          <path d="M7.5 10.5c0-3.3 2-5.5 4.5-5.5s4.5 2.2 4.5 5.5c0 2.5-.8 4.4-2.1 5.5l-.4 3.5h-4l-.4-3.5C8.3 14.9 7.5 13 7.5 10.5Z" fill="#EEF4FA" strokeLinejoin="round" />
          <path d="M12 10.5v5M5.5 9.5c-.8 1.5-.8 3.2 0 4.5M18.5 9.5c.8 1.5.8 3.2 0 4.5" strokeLinecap="round" />
        </svg>
      )
    case 'prisma':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M11.6 3.2 4.4 16.5l5.8 4.2 9.4-3-8-14.5Zm0 3.2v12.8" />
        </svg>
      )
    case 'html5':
      return (
        <svg {...shared}>
          <path d="M4.2 3.5h15.6l-1.4 15L12 20.5l-6.4-2-1.4-15Z" fill={accent} />
          <path d="M8 8h8l-.3 2.5h-4.7l.2 2.2h4.2l-.5 4-2.9.9-2.9-.9-.2-2" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'css3':
      return (
        <svg {...shared}>
          <path d="M4.2 3.5h15.6l-1.4 15L12 20.5l-6.4-2-1.4-15Z" fill={accent} />
          <path d="M7.8 8h8.4l-.4 2.3H10l.2 2h5.2l-.5 4.2-2.9.9-2.9-.9-.2-1.9" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'vercel':
      return (
        <svg {...shared}>
          <path d="M12 4 21 19.5H3L12 4Z" fill={accent} />
        </svg>
      )
    case 'laravel':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.65" strokeLinejoin="round">
          <path d="m4.5 7 3.5-2 3.5 2v7l4-2.2 4 2.2v4l-7.5 3.8L4.5 18V7Z" />
          <path d="M11.5 14 8 16V7m7.5 4.8L12 10" strokeLinecap="round" />
        </svg>
      )
    case 'wordpress':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.7">
          <circle cx="12" cy="12" r="9" />
          <path d="m6.5 8.5 3.1 8.5 2.4-6.2 2.4 6.2 3-8.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'git':
      return (
        <svg {...shared}>
          <path d="M12 2.6 21.4 12 12 21.4 2.6 12 12 2.6Z" fill={accent} />
          <circle cx="12" cy="8.5" r="1.4" fill="#fff" />
          <circle cx="12" cy="15.5" r="1.4" fill="#fff" />
          <circle cx="15.5" cy="12" r="1.4" fill="#fff" />
          <path d="M12 9.9v4.2m0-4.2 2.6 1.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'figma':
      return (
        <svg {...shared}>
          <path d="M9 3.5h3v5.5H9a2.75 2.75 0 1 1 0-5.5Z" fill="#F24E1E" />
          <path d="M12 3.5h3a2.75 2.75 0 1 1 0 5.5h-3V3.5Z" fill="#FF7262" />
          <path d="M12 9h3a2.75 2.75 0 1 1 0 5.5h-3V9Z" fill="#1ABCFE" />
          <path d="M9 9h3v5.5H9A2.75 2.75 0 1 1 9 9Z" fill="#A259FF" />
          <path d="M9 14.5h3v2.75a2.75 2.75 0 1 1-3-2.75Z" fill="#0ACF83" />
        </svg>
      )
    case 'framer':
      return (
        <svg {...shared}>
          <path d="M5 3.5h14v5.8H12L5 3.5Zm0 5.8h7l7 5.8H5V9.3Zm0 5.8h7V21l-7-5.9Z" fill={accent} />
        </svg>
      )
    case 'meta-ads':
      return (
        <svg {...shared} stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 12c-1.8-3-3.5-4.5-5.2-4.5-2.2 0-3.6 2.1-3.6 4.7 0 2.5 1.3 4.3 3.3 4.3 2 0 3.7-1.7 5.5-4.5 1.8-2.8 3.5-4.5 5.5-4.5 2 0 3.3 1.8 3.3 4.3 0 2.6-1.4 4.7-3.6 4.7-1.7 0-3.4-1.5-5.2-4.5Z" />
        </svg>
      )
    case 'google-ads':
      return (
        <svg {...shared}>
          <path d="m14.2 4.2 6 10.6a2.3 2.3 0 1 1-4 2.3l-6-10.6a2.3 2.3 0 0 1 4-2.3Z" fill="#4285F4" />
          <path d="m9.8 4.2-6 10.6a2.3 2.3 0 1 0 4 2.3l6-10.6a2.3 2.3 0 0 0-4-2.3Z" fill="#FBBC04" />
          <circle cx="6.2" cy="16" r="2.3" fill="#34A853" />
        </svg>
      )
    case 'ga4':
      return (
        <svg {...shared}>
          <rect x="15.5" y="4" width="4" height="16" rx="2" fill="#F9AB00" />
          <rect x="10" y="9.5" width="4" height="10.5" rx="2" fill={accent} />
          <circle cx="6.5" cy="17.5" r="2.3" fill={accent} />
        </svg>
      )
    case 'gtm':
      return (
        <svg {...shared}>
          <path d="m12 3.5 8.5 8.5-8.5 8.5L3.5 12 12 3.5Z" fill="#8AB4F8" />
          <path d="M12 3.5 20.5 12 12 20.5V3.5Z" fill={accent} />
          <circle cx="12" cy="12" r="2.2" fill="#fff" />
        </svg>
      )
    case 'tiktok-ads':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 4.2v10a3.6 3.6 0 1 1-2.6-3.4" />
          <path d="M14.5 4.2c.6 2 2.1 3.3 4.3 3.6" stroke="#EE1D52" />
        </svg>
      )
    case 'looker-studio':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.8">
          <circle cx="13.5" cy="9.5" r="4.8" fill="#E8F0FE" />
          <circle cx="7.5" cy="15.5" r="2.8" fill="#AECBFA" />
          <circle cx="15" cy="17.5" r="2" fill={accent} stroke="none" />
        </svg>
      )
    case 'hubspot':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.8">
          <circle cx="12" cy="12" r="3.4" />
          <circle cx="12" cy="5" r="1.5" fill={accent} stroke="none" />
          <circle cx="18.2" cy="15.5" r="1.5" fill={accent} stroke="none" />
          <circle cx="5.8" cy="15.5" r="1.5" fill={accent} stroke="none" />
          <path d="M12 8.6V6.5m2.9 7.2 2 1.1m-7.8-1.1-2 1.1" strokeLinecap="round" />
        </svg>
      )
    case 'hotjar':
      return (
        <svg {...shared}>
          <path d="M13.5 3.5c2 3.1.8 5.2-1.1 7.1-1.9 1.9-2.8 3.6-1.4 6.6-2.9-1.2-4.6-3.7-4.5-6.6.1-3.3 2.9-5.3 7-7.1Zm2.3 6.2c1.7 2.2 2.1 4.8.7 7.1-1 1.6-2.8 2.8-5 3.3 1.4-2.2 1.6-4.2.5-6.2.8-.6 2.5-2.1 3.8-4.2Z" fill={accent} />
        </svg>
      )
    case 'semrush':
      return (
        <svg {...shared}>
          <path d="M4 12.2c2.8-3.8 7-5.7 11.4-4.7 2.6.6 4.4 2.1 5.1 3.7-2.6-1.3-5.6-1.2-8.2.4 2.1.5 3.8 1.9 4.5 3.9-2.3-.7-4.8-.5-6.9.7 1.3 1 2 2.2 1.8 3.6C7.6 18.8 4.8 16 4 12.2Z" fill={accent} />
        </svg>
      )
    case 'php':
      return (
        <svg {...shared}>
          <ellipse cx="12" cy="12" rx="9.5" ry="5.5" fill={accent} />
          <path d="M7.5 14v-4h1.7c.9 0 1.4.4 1.4 1.2s-.5 1.3-1.4 1.3H7.5M12 10v4m0-2h1.6c.7 0 1.1.4 1.1 1v1m2.3 0v-4h1.7c.9 0 1.4.4 1.4 1.2s-.5 1.3-1.4 1.3H17" stroke="#fff" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'python':
      return (
        <svg {...shared}>
          <path d="M12 3.5c-2.8 0-3.2 1.2-3.2 2.6v1.8h3.5v.8H7c-1.8 0-3.3 1.1-3.3 3.3s1.2 3.3 2.8 3.3h1.6v-2c0-1.5 1.2-2.6 2.8-2.6h4.2c1.2 0 2.1-.9 2.1-2.2V6.1c0-1.5-1.2-2.6-5.2-2.6Z" fill={accent} />
          <path d="M12 20.5c2.8 0 3.2-1.2 3.2-2.6v-1.8h-3.5v-.8H17c1.8 0 3.3-1.1 3.3-3.3s-1.2-3.3-2.8-3.3h-1.6v2c0 1.5-1.2 2.6-2.8 2.6H8.9c-1.2 0-2.1.9-2.1 2.2v2.4c0 1.5 1.2 2.6 5.2 2.6Z" fill="#FFD43B" />
          <circle cx="10.3" cy="6" r=".8" fill="#fff" />
          <circle cx="13.7" cy="18" r=".8" fill="#111827" />
        </svg>
      )
    case 'sql':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.7">
          <ellipse cx="12" cy="6.2" rx="7" ry="2.6" fill="#E6F4FA" />
          <path d="M5 6.2v11.6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6.2" />
          <path d="M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" />
        </svg>
      )
    case 'go':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.8" strokeLinecap="round">
          <path d="M3.5 9.5h4.2M2.8 12h3.5M4 14.5h3.2" />
          <path d="M12.2 9.2a3.3 3.3 0 1 0 0 5.6h.8v-2.4h-1.5" strokeLinejoin="round" />
          <ellipse cx="17.8" cy="12" rx="2.7" ry="3" />
        </svg>
      )
    case 'rust':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.7">
          <circle cx="12" cy="12" r="7" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" strokeLinecap="round" />
          <path d="M9.2 15V9h3.4a1.7 1.7 0 0 1 0 3.4H9.2m2.6 0 2.6 2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'java':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 12h8.5v2.8a4.2 4.2 0 0 1-8.5 0V12Zm8.5.5h1.8a1.7 1.7 0 0 1 0 3.4h-1.8" />
          <path d="M10.2 5.2c1 1.4-.8 2.4.2 3.8M13.5 4.5c1 1.4-.8 2.4.2 3.8M6 19.5h11" />
        </svg>
      )
    case 'csharp':
      return (
        <svg {...shared}>
          <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z" fill={accent} />
          <path d="M12.4 9.2a3.3 3.3 0 1 0 0 5.6M15.4 9.5l-.6 5m2.4-5-.6 5m-2.4-3.2h3.8m-4.1 1.8h3.8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'sass':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9" fill="#FDF2F8" stroke={accent} strokeWidth="1.5" />
          <path d="M16.2 8.2c-2.6-1-6.5.2-6.5 2.4 0 1.8 3.8 1.5 3.8 3.6 0 1.6-2 2.8-4.5 2.6-1.4-.1-2.5-.8-2.8-1.6" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case 'vuejs':
      return (
        <svg {...shared}>
          <path d="M3 4.8h4.2L12 13.2l4.8-8.4H21L12 20 3 4.8Z" fill={accent} />
          <path d="M7.2 4.8h3.2L12 7.8l1.6-3h3.2L12 13.2 7.2 4.8Z" fill="#35495E" />
        </svg>
      )
    case 'nuxtjs':
      return (
        <svg {...shared}>
          <path d="m10.2 5-7 13h11.2L10.2 5Z" fill={accent} />
          <path d="m14.8 8.2-4.6 9.8H21l-6.2-9.8Z" fill="#00C16A" fillOpacity=".85" />
        </svg>
      )
    case 'svelte':
      return (
        <svg {...shared}>
          <path d="M17.2 5.2c-1.8-2.3-5-2.6-7.4-.9L6.5 6.6c-1.6 1.1-2.2 3.1-1.6 4.8.3.9 1 1.6 1.8 2-.4.7-.5 1.5-.3 2.4.6 2 2.7 3.3 4.8 3.2 1.1 0 2.1-.4 3-1l3.3-2.3c1.6-1.1 2.2-3.1 1.6-4.8-.3-.9-1-1.6-1.8-2 .4-.7.5-1.5.3-2.4-.1-.5-.2-.9-.4-1.3Z" fill={accent} />
          <path d="m10.5 14.8-2-1.1 5-3.4 2 1.1-5 3.4Z" fill="#fff" />
        </svg>
      )
    case 'astro':
      return (
        <svg {...shared}>
          <path d="M8.8 4.2h6.4l3.6 11.4c-1.9-.9-4.1-1.4-6.8-1.4s-4.9.5-6.8 1.4L8.8 4.2Z" fill="#111827" />
          <path d="M9.6 16.8c.7 2 1.8 3 2.4 3.5.6-.5 1.7-1.5 2.4-3.5-.8.4-1.6.5-2.4.5s-1.6-.1-2.4-.5Z" fill={accent} />
        </svg>
      )
    case 'express':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.2 12h6.2c0-2.4-1.3-4-3.1-4s-3.3 1.7-3.3 4.2c0 2.5 1.4 4.1 3.5 4.1 1.2 0 2.2-.5 2.8-1.3M13.5 8.5l6 7.5m0-7.5-6 7.5" />
        </svg>
      )
    case 'nestjs':
      return (
        <svg {...shared}>
          <path d="M12 3.5c-4.7 0-8.2 3.4-8.2 8 0 3.7 2.2 6.8 5.8 8.3-1.4-1.8-1.6-4-.5-5.6 1-1.4 2.8-1.7 4-.6.9.8.8 2.4-.2 3 2.8-.1 5.2-2.3 5.7-5.1C19.2 7.2 16.2 3.5 12 3.5Z" fill={accent} />
        </svg>
      )
    case 'django':
      return (
        <svg {...shared}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill={accent} />
          <path d="M10.5 7v8.2c-1 .3-2 .4-2.8 0-1.1-.5-1.6-1.6-1.5-2.8.1-1.3 1-2.2 2.4-2.2.7 0 1.3.2 1.9.5M14.5 9.8v5.8c0 1.4-.5 2.4-1.7 3M14.5 7.2v1" stroke="#fff" strokeWidth="1.65" strokeLinecap="round" />
        </svg>
      )
    case 'shopify':
      return (
        <svg {...shared}>
          <path d="M17.5 6.8 19 19l-7 1.8-7-1.6L6.4 6.8h11.1Z" fill={accent} />
          <path d="M9.5 6.8a2.5 2.5 0 0 1 5 0" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M13.4 10.7c-.7-.3-1.6-.2-2 .4-.4.6.1 1.2 1.1 1.6 1 .4 1.6 1 1.4 2-.2 1-1.2 1.5-2.5 1.3-.8-.1-1.5-.4-1.9-.8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    case 'mysql':
      return (
        <svg {...shared} stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 15.5c2.2-5 5.4-8.5 9.5-8.5 2.5 0 4.5 1.4 5.5 3.4-1.6-.4-3-.1-4.1.7 1.2 1.2 1.8 2.8 1.6 4.8-2-1.4-4.2-1.8-6.4-1.1-1.6.5-3.6 1-6.1.7Z" fill="#E6F4F8" />
        </svg>
      )
    case 'mongodb':
      return (
        <svg {...shared}>
          <path d="M12 3.2c2.8 3.2 4.5 6.6 4.5 10.1 0 3.1-1.8 5.4-4.5 6.9-2.7-1.5-4.5-3.8-4.5-6.9 0-3.5 1.7-6.9 4.5-10.1Z" fill={accent} />
          <path d="M12 7v14" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'redis':
      return (
        <svg {...shared}>
          <path d="m12 4.5 8 3.6-8 3.6-8-3.6 8-3.6Z" fill={accent} />
          <path d="m4 11.8 8 3.6 8-3.6M4 15.6l8 3.6 8-3.6" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'firebase':
      return (
        <svg {...shared}>
          <path d="m6.2 16.8 2.1-12.5c.1-.7 1-.9 1.4-.3l2.6 4.9 3.6-3.2c.5-.5 1.3-.2 1.4.5l1.3 10.6-6.2 3.6-6.2-3.6Z" fill={accent} />
          <path d="m6.2 16.8 9.7-10.5L18.6 16.8l-6.2 3.6-6.2-3.6Z" fill="#FFCA28" fillOpacity=".75" />
        </svg>
      )
    case 'cloudflare':
      return (
        <svg {...shared}>
          <path d="M16.8 16.8H7.2a3.3 3.3 0 0 1-.4-6.6 4.7 4.7 0 0 1 9.1-1 3.6 3.6 0 0 1 4 3.5c0 2.3-1.4 4.1-3.1 4.1Z" fill={accent} />
        </svg>
      )
    case 'docker':
      return (
        <svg {...shared}>
          <rect x="6" y="10" width="2.8" height="2.4" rx=".4" fill={accent} />
          <rect x="9.5" y="10" width="2.8" height="2.4" rx=".4" fill={accent} />
          <rect x="13" y="10" width="2.8" height="2.4" rx=".4" fill={accent} />
          <rect x="9.5" y="7" width="2.8" height="2.4" rx=".4" fill={accent} />
          <path d="M4.2 13.5h13.5c1.5 0 2.8-.8 3.3-2-.7 3.8-3.3 6.5-8.4 6.5-5 0-8.4-2.1-8.4-4.5Z" fill={accent} />
        </svg>
      )
    case 'aws':
      return (
        <svg {...shared}>
          <path d="M6.8 13.2v-3c0-1 .7-1.6 1.8-1.6s1.8.6 1.8 1.6v3m-3.6-1.5h3.6M13 8.8l1.2 4.4 1.2-3.2 1.2 3.2 1.2-4.4" stroke="#111827" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4.8 15.8c4.4 2.8 10 2.8 14.4 0m-1.6-.6 1.8.5-.7 1.7" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'netlify':
      return (
        <svg {...shared}>
          <path d="m12 3.2 8.8 8.8-8.8 8.8L3.2 12 12 3.2Z" fill={accent} />
          <path d="M7.5 12h9M12 7.5v9M8.8 8.8l6.4 6.4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'webflow':
      return (
        <svg {...shared}>
          <rect x="3" y="4.5" width="18" height="15" rx="3.5" fill={accent} />
          <path d="m6.5 9.2 1.8 5.6 2.1-4.2 1.6 4.2 3.2-5.6" stroke="#fff" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'sketch':
      return (
        <svg {...shared}>
          <path d="M7.2 5h9.6L21 10.2 12 19.5 3 10.2 7.2 5Z" fill={accent} />
          <path d="M3 10.2h18M7.2 5l4.8 14.5L16.8 5" stroke="#fff" strokeOpacity=".65" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      )
    case 'adobe-xd':
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#470137" />
          <path d="m7 9 3.6 6m0-6L7 15m9.8-6v6m0-3.2a1.8 1.8 0 1 0 0 3.2" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'photoshop':
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#001E36" />
          <path d="M7.4 15V9h2.2a1.7 1.7 0 0 1 0 3.4H7.4m9.2-.7c-.5-.4-1.2-.5-1.8-.3-.7.2-1 .9-.4 1.3.6.4 2 .5 2.1 1.4.1.9-.8 1.4-1.9 1.2-.5-.1-1-.3-1.4-.6" stroke={accent} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'illustrator':
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#330000" />
          <path d="M7.4 15 9.6 9l2.2 6m-3.6-1.8h2.8M15.4 11v4m0-6v.4" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'canva':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9.5" fill={accent} />
          <path d="M14.8 9.2c-.8-.7-1.8-1-2.8-1-2.2 0-3.8 1.7-3.8 3.9 0 2.2 1.5 3.7 3.6 3.7 1.2 0 2.2-.5 3-1.3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'youtube-ads':
      return (
        <svg {...shared}>
          <rect x="2.8" y="5.5" width="18.4" height="13" rx="3.8" fill={accent} />
          <path d="m10.2 9.4 4.8 2.6-4.8 2.6V9.4Z" fill="#fff" />
        </svg>
      )
    case 'linkedin-ads':
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="18" height="18" rx="3.5" fill={accent} />
          <path d="M7.8 10.5V16m0-8.2v.4M11.5 16v-5.5m0 1.4c.5-.9 1.3-1.4 2.4-1.4 1.6 0 2.4 1 2.4 2.7V16" stroke="#fff" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'pinterest-ads':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9.5" fill={accent} />
          <path d="M10.2 17.5 11.4 12m-.5-1.2c-.7-1.1-.4-2.8 1-3.3 1.4-.6 3 .2 3.2 1.7.2 1.6-.9 3-2.4 3-.8 0-1.4-.4-1.7-1" stroke="#fff" strokeWidth="1.65" strokeLinecap="round" />
        </svg>
      )
    case 'shopee-ads':
      return (
        <svg {...shared}>
          <path d="M6.2 7.5h11.6l1 12.2H5.2l1-12.2Z" fill={accent} />
          <path d="M9.4 7.5a2.6 2.6 0 0 1 5.2 0" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M13.8 11.4c-.7-.5-1.9-.6-2.5.1-.6.6-.2 1.4.9 1.9 1.1.4 1.7 1.1 1.4 2-.3 1-1.5 1.4-2.8 1.1-.7-.2-1.3-.5-1.7-.9" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    case 'ahrefs':
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="18" height="18" rx="4" fill={accent} />
          <path d="m8.2 16 3.8-8.2L15.8 16m-5.6-2.5h3.6" stroke="#fff" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'klaviyo':
      return (
        <svg {...shared}>
          <path d="M4 6.5h16l-4.2 5.5L20 17.5H4V6.5Z" fill={accent} />
        </svg>
      )
    case 'mailchimp':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9" fill="#FFE01B" stroke={accent} strokeWidth="1.4" />
          <circle cx="10" cy="10.8" r="1" fill="#111827" />
          <circle cx="14.2" cy="10.8" r="1" fill="#111827" />
          <path d="M9.2 14c.8 1 1.8 1.5 2.9 1.5 1.1 0 2.1-.5 2.8-1.4" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
    case 'mixpanel':
      return (
        <svg {...shared}>
          <circle cx="6.2" cy="12" r="2.6" fill={accent} />
          <circle cx="12.4" cy="12" r="2" fill={accent} fillOpacity=".75" />
          <circle cx="17.8" cy="12" r="1.4" fill={accent} fillOpacity=".5" />
        </svg>
      )
  }
}

export function StackLogoIcon({
  stackKey,
  className = 'h-7 w-7 shrink-0',
}: {
  stackKey: string
  className?: string
}) {
  const item = getStackItem(stackKey)
  if (!item) return null
  return renderStackIcon(item.key, item.accent, className)
}

export function StackLogoBadge({
  stackKey,
  variant = 'pill',
  className = '',
}: {
  stackKey: string
  variant?: 'pill' | 'tile' | 'minimal'
  className?: string
}) {
  const item = getStackItem(stackKey)
  if (!item) return null

  if (variant === 'minimal') {
    return (
      <div className={`group inline-flex flex-col items-center gap-2.5 border-0 text-center ${className}`}>
        <div className="flex h-16 w-16 items-center justify-center rounded-none bg-ice transition-transform duration-200 group-hover:-translate-y-0.5 sm:h-20 sm:w-20">
          {renderStackIcon(item.key, item.accent, 'h-9 w-9 shrink-0 sm:h-11 sm:w-11')}
        </div>
        <span className="font-display text-sm font-medium text-navy">{item.label}</span>
      </div>
    )
  }

  if (variant === 'tile') {
    return (
      <div className={`flex items-center gap-3.5 border border-line bg-white p-4 ${className}`}>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none bg-ice">
          {renderStackIcon(item.key, item.accent, 'h-6 w-6 shrink-0')}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-navy">{item.label}</p>
          <p className="truncate text-[11px] text-slate">{STACK_GROUP_LABELS[item.group]}</p>
        </div>
      </div>
    )
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-none border border-line bg-white px-3 py-1 text-xs font-medium text-navy ${className}`}
    >
      {renderStackIcon(item.key, item.accent, 'h-4 w-4 shrink-0')}
      <span>{item.label}</span>
    </span>
  )
}
