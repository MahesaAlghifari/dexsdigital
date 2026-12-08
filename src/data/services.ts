import type {
  HomeBriefSectionCopy,
  HomeData,
  HomePillarItem,
  HomeTestimonialItem,
  ServiceConnectedGrowthBlock,
  ServiceDeliveryStep,
  ServicePlanItem,
  ServicesOverviewData,
} from '@/types'

export const HOME_PILLARS_DEFAULT: HomePillarItem[] = [
  {
    id: 'meta-ads',
    tabLabel: 'META ADS',
    title: 'META ADS',
    description: 'Creative-led acquisition campaigns across Instagram & Facebook built for qualified demand.',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'google-ads',
    tabLabel: 'GOOGLE ADS',
    title: 'GOOGLE ADS',
    description: 'High-intent search and display capture structured around unit economics.',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'commercial-paid',
    tabLabel: 'COMMERCIAL PAID',
    title: 'COMMERCIAL PAID',
    description: 'Full-funnel paid commercial campaigns engineered from offer positioning to closed revenue.',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'web-development',
    tabLabel: 'WEB DEVELOPMENT',
    title: 'WEB DEVELOPMENT',
    description: 'Custom high-converting websites and web apps built for speed, clarity, and ownership.',
    to: '/services#web-development',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'seo-geo',
    tabLabel: 'SEO/GEO',
    title: 'SEO/GEO',
    description: 'Organic search and AI answer engine visibility backed by clean technical architecture.',
    to: '/services#web-development',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'ads-creative',
    tabLabel: 'ADS CREATIVE',
    title: 'ADS CREATIVE',
    description: 'Conversion-focused static, carousel, and short-form video hooks tested to scale winning angles.',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
]

export const HOME_TESTIMONIALS_DEFAULT: HomeTestimonialItem[] = [
  {
    eyebrow: 'FOUNDER SAY',
    heading: 'DEXS DIGITAL',
    quote:
      '“We build digital systems that unite crisp commercial positioning, fast React engineering, and conversion architecture — so businesses own a growth engine they can scale without agency bottlenecks.”',
    author: 'AFRIZAR KUMAR',
    role: 'Founder & CEO Dexs Digital',
  },
]

export const HOME_BRIEF_DEFAULT: HomeBriefSectionCopy = {
  eyebrow: 'SIGN UP TO OUR',
  heading: 'DIGITAL BRIEF',
  boxTitle: 'DIRECTIONS FOR USE',
  boxBody:
    'Stay sharp on web performance, conversion UX, and paid growth tactics built for modern businesses.',
  highlightText:
    'Every issue delivers practical digital strategy, case breakdowns, and tech notes straight from the Dexs team — zero spam.',
  emailPlaceholder: 'YOUR EMAIL',
  buttonLabel: 'SUBSCRIBE',
}

export const HOME_APPROACH_HIGHLIGHTS_DEFAULT: Array<{ title: string; description: string }> = [
  {
    title: 'Strategy First',
    description: 'Every engagement begins with commercial goals and clear buyer positioning.',
  },
  {
    title: 'Built for Speed & UX',
    description: 'Modern, lightweight digital experiences crafted to convert across every screen.',
  },
  {
    title: 'Within 1x24 Hours Reply',
    description: 'Direct communication, structured milestones, and transparent reporting.',
  },
]

export const HOME_SELECTED_WORK_DEFAULT = {
  eyebrow: 'SELECTED WORK',
  title: 'Good work speaks through results.',
}

export const HOME_DATA: HomeData = {
  hero: {
    code: 'DEXS / 001',
    tag: 'DIGITAL MARKETING, WEB & CREATIVE AGENCY',
    titlePrefix: 'Beyond traffic. We scale',
    titleEmphasis: 'leads & brand growth.',
    description:
      'We help brands grow through strategy, creative content, high-converting websites, and data-driven advertising built for high-quality leads and sales.',
    primaryCta: { label: 'Start a Project', to: '/contact' },
    secondaryCta: { label: 'Explore Our Services', to: '/services' },
    visualIndex: '01',
    captionLabel: 'INTEGRATED SYSTEM',
    captionItems: ['Strategy', 'Creative', 'Performance'],
    footnoteLeft: 'WEB DEVELOPMENT',
    footnoteRight: 'PERFORMANCE MARKETING',
  },
  intro: {
    index: '01 / APPROACH',
    title: 'The right strategy delivers cost efficiency and maximum results.',
    text: 'Without a clear strategy, advertising costs rise while conversions lag. We combine strategy, creative content, web engineering, and data-driven ads into one integrated system that grows quality leads and sales.',
  },
  pillars: HOME_PILLARS_DEFAULT,
  testimonials: HOME_TESTIMONIALS_DEFAULT,
  briefSection: HOME_BRIEF_DEFAULT,
  approachHighlights: HOME_APPROACH_HIGHLIGHTS_DEFAULT,
  whatWeDo: {
    eyebrow: 'THE SOLUTION WE OFFER',
    title: 'Strategy, creative, and performance in one integrated system.',
    panels: [
      {
        number: '01',
        eyebrow: 'WEB DEVELOPMENT',
        titleLines: ['Digital experiences', 'that convert.'],
        description:
          'Conversion-focused websites built to strengthen brand positioning, clarify your offer, and capture qualified leads.',
        linkLabel: 'Explore Web Development',
        to: '/services#web-development',
        variant: 'blue',
      },
      {
        number: '02',
        eyebrow: 'PERFORMANCE MARKETING',
        titleLines: ['Data-driven ads', 'built for sales.'],
        description:
          'Integrated creative content, short-form video, and performance campaigns engineered to increase leads, reduce ad costs, and scale revenue.',
        linkLabel: 'Explore Performance Marketing',
        to: '/services#performance-marketing',
        variant: 'pale',
      },
    ],
  },
  selectedWork: HOME_SELECTED_WORK_DEFAULT,
  whyDexs: {
    eyebrow: 'WHY CHOOSE OUR SERVICES',
    titleLines: ['Transparent execution.', 'Measurable, result-oriented growth.'],
    principles: [
      {
        number: '01',
        title: 'Results-Oriented Focus.',
        description:
          'Our focus goes beyond clicks—prioritizing high-quality leads, stronger closing rates, and lasting brand growth.',
      },
      {
        number: '02',
        title: 'Data-Driven & Tailored Creative.',
        description:
          'Market insights paired with creative production, short-form video, and copy tailored to your target audience.',
      },
      {
        number: '03',
        title: 'Specialist Team & Clear Reporting.',
        description:
          'Dedicated ads, creative, copy, and web specialists backed by transparent real-time reporting.',
      },
    ],
  },
  processSteps: [
    { number: '01', title: 'Audit', description: 'Brand, market & ad funnel evaluation.' },
    { number: '02', title: 'Strategize', description: 'Positioning, audience & KPI objective setting.' },
    { number: '03', title: 'Produce & Launch', description: 'Tailored creative, landing build & campaign launch.' },
    { number: '04', title: 'Scale & Report', description: 'CPL optimization, retargeting & transparent evaluation.' },
  ],
}

export const SERVICES_CONNECTED_GROWTH_DEFAULT: Record<'web' | 'marketing', ServiceConnectedGrowthBlock> = {
  web: {
    eyebrow: 'CONNECTED ARCHITECTURE',
    title: 'Every page engineered to convert.',
    text: 'Research, visual clarity, and fast front-end engineering reinforce each other so visitors understand your brand positioning and convert into qualified leads.',
    nodes: [
      { title: 'STRATEGY', subtitle: 'Clear buyer journeys' },
      { title: 'DESIGN & BUILD', subtitle: 'Fast, responsive interfaces' },
      { title: 'OWNERSHIP', subtitle: 'Easy admin dashboard control' },
    ],
  },
  marketing: {
    eyebrow: 'INTEGRATED SYSTEM',
    title: 'Strategy, creative, and performance working together.',
    text: 'We combine strategy, creative content, and data-driven advertising to increase leads & sales, reduce wasted ad costs, build engagement, and strengthen brand positioning.',
    nodes: [
      { title: 'STRATEGY', subtitle: 'Market audit & lower CPL plan' },
      { title: 'CREATIVE', subtitle: 'Tailored copy & short-form video' },
      { title: 'PERFORMANCE', subtitle: 'High-quality leads & sales' },
    ],
  },
}

export const SERVICES_PROCESS_DEFAULT: Record<'web' | 'marketing', ServiceDeliveryStep[]> = {
  web: [
    {
      number: '01',
      title: 'Discovery & Structure',
      description: 'Align business goals, buyer needs, and page hierarchy before visual work starts.',
      tags: ['Sitemap', 'Goal Alignment'],
    },
    {
      number: '02',
      title: 'UI & UX Design',
      description: 'Craft clean responsive layouts so visitors trust your offer on every device.',
      tags: ['Wireframes', 'Visual System'],
    },
    {
      number: '03',
      title: 'Build & Launch',
      description: 'Fast engineering paired with intuitive admin dashboard updates and verified live QA.',
      tags: ['Responsive Build', 'Live QA'],
    },
    {
      number: '04',
      title: 'Handover & Growth',
      description: 'Visual user manual and analytics setup so your team scales content freely.',
      tags: ['User Manual', 'Analytics Setup'],
    },
  ],
  marketing: [
    {
      number: '01',
      title: 'Brand & Market Audit',
      description: 'Evaluate brand positioning, past ad spend, and conversion leaks before scaling.',
      tags: ['Brand Audit', 'Market Insights'],
    },
    {
      number: '02',
      title: 'Strategy & Objective Setting',
      description: 'Define funnel angles and 30–180 day KPI targets across Leads, CPL, and CTR.',
      tags: ['Funnel Strategy', 'KPI Targets'],
    },
    {
      number: '03',
      title: 'Creative & Campaign Launch',
      description: 'Produce tailored short-form video, trust-building creatives, and structured ad launches.',
      tags: ['Creative Production', 'Campaign Launch'],
    },
    {
      number: '04',
      title: 'Optimize & Report',
      description: 'Retarget warm audiences, reduce CPL, and deliver clear real-time evaluation.',
      tags: ['Optimization & Scaling', 'Live Reporting'],
    },
  ],
}

export const SERVICES_PLANS_DEFAULT: Record<'web' | 'marketing', ServicePlanItem[]> = {
  web: [
    {
      name: 'Starter Landing Site',
      cadence: 'Focused One-Page',
      summary: 'High-converting campaign or company landing page built fast for immediate credibility.',
      features: [
        'Custom responsive layout',
        'Mobile-first speed optimization',
        'Lead & WhatsApp integration',
        'Basic SEO metadata setup',
      ],
      to: '/contact?service=Web+Development',
    },
    {
      name: 'Business Growth Website',
      cadence: 'Most Popular · Full Site',
      summary: 'Multi-page brand website designed to explain your value clearly and capture inbound leads.',
      features: [
        'Custom UI & UX design system',
        'Responsive multi-page development',
        'Admin Dashboard integration',
        'Visual user manual & handover',
      ],
      to: '/contact?service=Web+Development',
      featured: true,
    },
    {
      name: 'Custom Web Platform',
      cadence: 'Scale & Web App',
      summary: 'Tailored interactive web applications with structured databases and custom workflows.',
      features: [
        'Full-stack architecture & API',
        'Role-based Admin Dashboard tools',
        'Analytics & event instrumentation',
        'Post-launch technical support',
      ],
      to: '/contact?service=Web+Development',
    },
  ],
  marketing: [
    {
      name: 'Starter',
      cadence: 'For Emerging Brands · Customizable',
      summary:
        'Built for emerging brands establishing structured creative, verified tracking, and initial paid acquisition tailored to your budget.',
      features: [
        'Brand, market & tracking audit (Meta/GA4)',
        'Structured Meta Ads or Google Search setup',
        'Core creative & ad copy angles',
        'Clear monthly Leads, CPL & CTR report',
      ],
      to: '/contact?service=Performance+Marketing',
    },
    {
      name: 'Growth',
      cadence: 'Most Popular · Scale Leads & Sales',
      summary:
        'Designed to scale high-quality leads and sales while cutting wasted ad spend through continuous creative testing.',
      features: [
        'Ad funnel & retargeting optimization',
        'Educational short-form video & creative testing',
        'Dedicated offer page alignment',
        '30–180 day KPI tracking & CPL reduction',
      ],
      to: '/contact?service=Performance+Marketing',
      featured: true,
    },
    {
      name: 'Scale',
      cadence: 'Full Digital Growth System',
      summary:
        'Complete growth partnership uniting multi-channel ads, specialist creative & copy production, and landing page CRO—customizable to budget.',
      features: [
        'Full-funnel creative, ads & web CRO sprints',
        'Specialist Ads, Creative & Copy team',
        'Transparent real-time analytics monitoring',
        'Executive growth reviews & KPI scaling',
      ],
      to: '/contact?service=Both+Services',
    },
  ],
}

export const SERVICES_PORTFOLIO_PROOF_DEFAULT = {
  eyebrow: 'PORTFOLIO PROOF',
  title: 'Want to see these processes applied to real engagements?',
  ctaLabel: 'View Project',
}

export const SERVICES_OVERVIEW: ServicesOverviewData = {
  hero: {
    eyebrow: 'OUR SERVICES',
    title: 'Strategy, Creative & Performance Growth',
    text: 'Packages are customizable based on your budget requirements—built to drive high-quality leads, sales, and long-term brand growth.',
  },
  offerings: [
    {
      number: '01',
      eyebrow: 'WEB DEVELOPMENT',
      title: 'Build the digital foundation your business deserves.',
      description: 'We plan, design, and develop websites that clarify your value, strengthen credibility, and convert qualified leads.',
      linkLabel: 'Explore Web Development',
      to: '/services#web-development',
      features: [
        'Digital strategy & planning',
        'UX and UI design',
        'Responsive development',
        'Admin Dashboard Integration',
        'SEO & analytics foundation',
        'Ongoing optimization',
      ],
    },
    {
      number: '02',
      eyebrow: 'PERFORMANCE MARKETING',
      title: 'Turn strategy and creative into qualified leads.',
      description: 'We combine strategy, creative content, and data-driven advertising to increase sales, lower CPL, and grow brand equity.',
      linkLabel: 'Explore Performance Marketing',
      to: '/services#performance-marketing',
      features: [
        'Brand & market audit',
        'Meta Ads & Google Analytics setup',
        'Tailored creative & short-form video',
        'Ad funnel & retargeting optimization',
        'CPL, CTR & conversion optimization',
        'Transparent real-time reporting',
      ],
    },
  ],
  connectedGrowth: {
    eyebrow: 'INTEGRATED SYSTEM',
    title: 'Strategy, creative, and performance working together.',
    text: 'We combine strategy, creative content, and performance marketing into one integrated system to increase leads & sales and reduce ad costs.',
    nodes: [
      { title: 'STRATEGY', subtitle: 'Market audit & lower CPL plan' },
      { title: 'CREATIVE', subtitle: 'Tailored copy & short-form video' },
      { title: 'PERFORMANCE', subtitle: 'High-quality leads & sales' },
    ],
  },
  connectedGrowthByCategory: SERVICES_CONNECTED_GROWTH_DEFAULT,
  processByCategory: SERVICES_PROCESS_DEFAULT,
  plansByCategory: SERVICES_PLANS_DEFAULT,
  portfolioProof: SERVICES_PORTFOLIO_PROOF_DEFAULT,
  ctaTitle: "Let's design a smarter path to growth.",
}
