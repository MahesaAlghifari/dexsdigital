import type { CaseStudySection, Project, ProjectCategory } from '@/types'

export const WORK_FILTERS: Array<'All Projects' | ProjectCategory> = [
  'All Projects',
  'Web Development',
  'Performance Marketing',
  'Digital Experience',
]

export const PROJECTS: Project[] = [
  {
    slug: 'karyaflow-workspace',
    name: 'KaryaFlow Workspace',
    scopeLabel: 'Full-Stack Web App',
    overviewTitle: 'Built so teams and clients collaborate without scattered spreadsheets.',
    overviewImageUrl: null,
    clientName: 'KaryaFlow Software (Concept)',
    industry: 'B2B SaaS',
    category: 'Web Development',
    services: 'Full-Stack Web App, Design System, Database Architecture',
    timeline: '8 Weeks · Concept Showcase',
    overview:
      'KaryaFlow replaces fragmented files spread across chats and emails so teams track project progress, approvals, and billing in one clear workspace.',
    tone: 'visual-blue',
    mockupStyle: 'none',
    coverImageUrl: null,
    liveUrl: null,
    repoUrl: null,
    stackKeys: ['react', 'typescript', 'tailwindcss', 'vite', 'supabase', 'postgresql'],
    galleryImages: [],
    metrics: [
      { label: 'Client onboarding time', value: '3x Faster', detail: 'Guided workspace creation to live client board' },
      { label: 'Mobile speed score target', value: '99/100', detail: 'Fast loading experience across phones and laptops' },
      { label: 'Content updates by internal team', value: '100% Self-Serve', detail: 'Manage pages and deliverables without coding' },
    ],
    isFictional: true,
    isFeaturedHome: true,
  },
  {
    slug: 'aurelia-botanicals-scale',
    name: 'Aurelia Botanicals',
    scopeLabel: 'Paid Ads & Funnel',
    overviewTitle: 'Aligning paid social creative directly with pages designed to convert.',
    overviewImageUrl: null,
    clientName: 'Aurelia Botanicals (Concept)',
    industry: 'D2C Skincare & Beauty',
    category: 'Performance Marketing',
    services: 'Meta Ads, TikTok Ads, Funnel CRO, Server-Side Tracking',
    timeline: '12 Weeks · Concept Showcase',
    overview:
      'Matching each Meta and TikTok ad angle to a dedicated product landing page helps skincare buyers move naturally from discovery to checkout.',
    tone: 'visual-navy',
    mockupStyle: 'none',
    coverImageUrl: null,
    liveUrl: null,
    repoUrl: null,
    stackKeys: ['meta-ads', 'tiktok-ads', 'ga4', 'gtm', 'looker-studio', 'hotjar'],
    galleryImages: [],
    metrics: [
      { label: 'Blended campaign return target', value: '4.1x ROAS', detail: 'Consistent return across cold and retargeting ads' },
      { label: 'Cost per purchase improvement', value: '-32% CPA', detail: 'Lower acquisition costs via faster offer pages' },
      { label: 'Creative & landing page alignment', value: '2.4x CTR', detail: 'Consistent messaging from social ad to checkout' },
    ],
    isFictional: true,
    isFeaturedHome: true,
  },
]

const CASE_STUDY_SECTIONS_BY_SLUG: Record<string, CaseStudySection[]> = {
  'karyaflow-workspace': [
    {
      sectionKey: 'design',
      sectionLabel: '03 / DESIGN',
      heading: 'UI & UX Design',
      shortSummary: 'Clean user flows & visual screens',
      text: 'Designing a clean, modern layout so visitors immediately understand your offer and feel confident reaching out on any device.',
      deliverables: ['Wireframes', 'Visual System', 'Mobile Preview'],
      images: [],
      isNotice: false,
    },
    {
      sectionKey: 'development',
      sectionLabel: '04 / DEVELOPMENT',
      heading: 'Development',
      shortSummary: 'Fast build & easy admin updates',
      text: 'Turning approved designs into a fast, responsive website that is easy for your team to update anytime without touching code.',
      deliverables: ['Responsive Build', 'Admin Dashboard', 'Speed Optimization'],
      images: [],
      isNotice: false,
    },
    {
      sectionKey: 'testing-deploy',
      sectionLabel: '05 / LAUNCH',
      heading: 'Testing & Deploy',
      shortSummary: 'Cross-device QA & public launch',
      text: 'Checking every button, form, and mobile view thoroughly before launching your site live to the public with active HTTPS security.',
      deliverables: ['Cross-Device QA', 'Domain & SSL', 'Live Launch'],
      images: [],
      isNotice: false,
    },
    {
      sectionKey: 'documentation',
      sectionLabel: '06 / HANDOVER',
      heading: 'Documentation & User Manual',
      shortSummary: 'Visual handbook for your team',
      text: 'Every project concludes with clear documentation and a visual User Manual so your team can publish content and manage updates independently.',
      deliverables: ['Project Docs', 'Visual User Manual', 'Team Handover'],
      images: [],
      isNotice: false,
    },
  ],
  'aurelia-botanicals-scale': [
    {
      sectionKey: 'research-strategy',
      sectionLabel: '03 / STRATEGY',
      heading: 'Research & Funnel Strategy',
      shortSummary: 'Audience map & buyer journey',
      text: 'Mapping your ideal skincare buyers, core product hooks, and the clearest path from first ad click to completed order.',
      deliverables: ['Buyer Mapping', 'Funnel Architecture', 'Conversion Tracking'],
      images: [],
      isNotice: false,
    },
    {
      sectionKey: 'creatives-landing',
      sectionLabel: '04 / PRODUCTION',
      heading: 'Ad Creatives & Landing Pages',
      shortSummary: 'Matched visuals & offer pages',
      text: 'Producing aligned Meta and TikTok ad visuals paired with dedicated offer pages so prospects see one consistent promise.',
      deliverables: ['Video & Static Ads', 'Offer Landing Page', 'Mobile Checkout'],
      images: [],
      isNotice: false,
    },
    {
      sectionKey: 'launch-optimization',
      sectionLabel: '05 / OPTIMIZATION',
      heading: 'Campaign Launch & Optimization',
      shortSummary: 'Live testing & budget protection',
      text: 'Launching tracked campaigns and rotating creative angles routinely so ad spend concentrates on the best-performing combinations.',
      deliverables: ['Routine Pacing', 'Audience Testing', 'Budget Protection'],
      images: [],
      isNotice: false,
    },
    {
      sectionKey: 'reports-playbook',
      sectionLabel: '06 / REPORTING',
      heading: 'Monthly Reports & Playbook',
      shortSummary: 'Clear reporting & next-step plan',
      text: 'You receive easy-to-read visual performance reports—never confusing spreadsheets—alongside an actionable playbook for next month.',
      deliverables: ['Visual Report', 'Clear Insights', 'Next-Month Playbook'],
      images: [],
      isNotice: false,
    },
  ],
}

export function buildCaseStudySections(project: Project): CaseStudySection[] {
  const customSections = CASE_STUDY_SECTIONS_BY_SLUG[project.slug]
  if (customSections) {
    return customSections.map((section) => ({
      ...section,
      deliverables: section.deliverables ? [...section.deliverables] : [],
      images: section.images ? section.images.map((img) => ({ ...img })) : [],
    }))
  }

  if (project.category === 'Performance Marketing') {
    return CASE_STUDY_SECTIONS_BY_SLUG['aurelia-botanicals-scale'].map((section) => ({
      ...section,
      deliverables: section.deliverables ? [...section.deliverables] : [],
      images: [],
    }))
  }

  return CASE_STUDY_SECTIONS_BY_SLUG['karyaflow-workspace'].map((section) => ({
    ...section,
    deliverables: section.deliverables ? [...section.deliverables] : [],
    images: [],
  }))
}
