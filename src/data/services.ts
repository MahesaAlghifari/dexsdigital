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
    id: 'dexs-digital',
    tabLabel: 'DEXS DIGITAL',
    title: 'DEXS DIGITAL',
    description: 'Strategy, design, and performance engineering that work together.',
    to: '/about',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'web-dev',
    tabLabel: 'WEB DEV',
    title: 'WEB DEV',
    description: 'Custom high-converting websites and web apps built for speed.',
    to: '/services#web-development',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'ui-ux',
    tabLabel: 'UI / UX',
    title: 'UI / UX',
    description: 'Clean conversion architecture and responsive product interfaces.',
    to: '/services#web-development',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'systems',
    tabLabel: 'SYSTEMS',
    title: 'SYSTEMS',
    description: 'Self-serve Admin Dashboards and scalable cloud backends.',
    to: '/work',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'meta-ads',
    tabLabel: 'META ADS',
    title: 'META ADS',
    description: 'Creative-led acquisition campaigns across social feeds.',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'google-ads',
    tabLabel: 'GOOGLE ADS',
    title: 'GOOGLE ADS',
    description: 'High-intent search capture structured around unit economics.',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
  {
    id: 'analytics',
    tabLabel: 'ANALYTICS',
    title: 'ANALYTICS',
    description: 'Tracking instrumentation, CRO testing, and clear growth reports.',
    to: '/services#performance-marketing',
    ctaLabel: 'LEARN MORE',
  },
]

export const HOME_TESTIMONIALS_DEFAULT: HomeTestimonialItem[] = [
  {
    eyebrow: 'PARTNERS SAY',
    heading: 'DEXS DIGITAL',
    quote:
      '“Combining commercial positioning, custom React architecture, and fast self-serve publishing removed bottlenecks and gave our team complete ownership from day one.”',
    author: 'FOUNDER & PRODUCT LEAD',
    role: 'Web Platform & Custom CMS Engagement',
  },
  {
    eyebrow: 'GROWTH OUTCOMES',
    heading: 'PERFORMANCE FIRST',
    quote:
      '“Instead of driving ad spend to disconnected pages, matching every paid creative angle directly to conversion-focused landing architecture raised lead quality immediately.”',
    author: 'HEAD OF GROWTH',
    role: 'Meta Ads & Funnel Optimization',
  },
  {
    eyebrow: 'SYSTEMS & HANDOVER',
    heading: 'ZERO BOTTLENECKS',
    quote:
      '“Our internal team updates case studies, service plans, and campaign insights directly in Supabase CMS without waiting on code deployments.”',
    author: 'OPERATIONS DIRECTOR',
    role: 'Digital Systems & Reporting Engagement',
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
    tag: 'DIGITAL GROWTH PARTNER',
    titlePrefix: 'We turn digital potential into',
    titleEmphasis: 'measurable growth.',
    description: 'We build high-performing websites and strategic advertising experiences that help ambitious businesses grow.',
    primaryCta: { label: 'Start a Project', to: '/contact' },
    secondaryCta: { label: 'Explore Our Services', to: '/services' },
    visualIndex: '01',
    captionLabel: 'FORM / FUNCTION',
    captionItems: ['Strategy', 'Design', 'Performance'],
    footnoteLeft: 'WEB DEVELOPMENT',
    footnoteRight: 'PERFORMANCE MARKETING',
    scrollNote: 'SCROLL TO EXPLORE ↓',
  },
  intro: {
    index: '01 / APPROACH',
    title: 'Great digital experiences start with the right strategy.',
    text: "We bring strategy, design, and performance together to create digital solutions that don't just look good — they work.",
  },
  pillars: HOME_PILLARS_DEFAULT,
  testimonials: HOME_TESTIMONIALS_DEFAULT,
  briefSection: HOME_BRIEF_DEFAULT,
  approachHighlights: HOME_APPROACH_HIGHLIGHTS_DEFAULT,
  whatWeDo: {
    eyebrow: 'WHAT WE DO',
    title: 'Two capabilities. One growth objective.',
    panels: [
      {
        number: '01',
        eyebrow: 'WEB DEVELOPMENT',
        titleLines: ['Digital experiences', 'that convert.'],
        description: 'Purposeful websites built to communicate value and create meaningful customer experiences.',
        linkLabel: 'Explore Web Development',
        to: '/services#web-development',
        variant: 'blue',
      },
      {
        number: '02',
        eyebrow: 'PERFORMANCE MARKETING',
        titleLines: ['Advertising built', 'around results.'],
        description: 'Strategic paid media campaigns designed to reach the right audience and improve business performance.',
        linkLabel: 'Explore Performance Marketing',
        to: '/services#performance-marketing',
        variant: 'pale',
      },
    ],
  },
  selectedWork: HOME_SELECTED_WORK_DEFAULT,
  whyDexs: {
    eyebrow: 'WHY DEXS',
    titleLines: ['More than execution.', 'A strategic approach to growth.'],
    principles: [
      { number: '01', title: 'Strategy First.', description: 'Every decision begins with the business objective and the audience.' },
      { number: '02', title: 'Design With Purpose.', description: 'Clear, considered experiences that make value easier to understand.' },
      { number: '03', title: 'Performance Focused.', description: 'Measured, tested, and continuously improved around meaningful outcomes.' },
    ],
  },
  processSteps: [
    { number: '01', title: 'Discover', description: 'Understand the context and opportunity.' },
    { number: '02', title: 'Strategize', description: 'Define the right direction and plan.' },
    { number: '03', title: 'Execute', description: 'Bring the strategy to life with precision.' },
    { number: '04', title: 'Optimize', description: 'Learn from performance and improve.' },
  ],
}

export const SERVICES_CONNECTED_GROWTH_DEFAULT: Record<'web' | 'marketing', ServiceConnectedGrowthBlock> = {
  web: {
    eyebrow: 'CONNECTED ARCHITECTURE',
    title: 'Every page engineered to convert.',
    text: 'Research, visual clarity, and fast front-end engineering reinforce each other so visitors understand your offer and take action.',
    nodes: [
      { title: 'STRATEGY', subtitle: 'Clear buyer journeys' },
      { title: 'DESIGN & BUILD', subtitle: 'Fast, responsive interfaces' },
      { title: 'OWNERSHIP', subtitle: 'Easy admin dashboard control' },
    ],
  },
  marketing: {
    eyebrow: 'CONNECTED FUNNEL',
    title: 'Every campaign tuned around qualified demand.',
    text: 'Targeting, creative testing, and conversion landing pages work together to lower acquisition cost and scale returns.',
    nodes: [
      { title: 'DEMAND', subtitle: 'High-intent targeting' },
      { title: 'LANDING ALIGNMENT', subtitle: 'Consistent message & CRO' },
      { title: 'SCALE', subtitle: 'Measured ROAS improvement' },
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
      showcaseHeadline: 'User journeys & conversion architecture mapped upfront.',
      showcaseDetail: 'Clear page hierarchy and buyer priorities structured before pixels are drawn.',
      imageUrl: null,
      gradientClass: 'from-[#0f172a] via-[#172554] to-[#245bdb]',
    },
    {
      number: '02',
      title: 'UI & UX Design',
      description: 'Craft clean responsive layouts so visitors trust your offer on every device.',
      tags: ['Wireframes', 'Visual System'],
      showcaseHeadline: 'Modern interfaces built for readability and credibility.',
      showcaseDetail: 'Interactive screen systems tested across desktop and mobile viewports.',
      imageUrl: null,
      gradientClass: 'from-[#111827] via-[#1e3a8a] to-[#3b82f6]',
    },
    {
      number: '03',
      title: 'Build & Launch',
      description: 'Fast engineering paired with intuitive admin dashboard updates and verified live QA.',
      tags: ['Responsive Build', 'Live QA'],
      showcaseHeadline: 'Production-grade code paired with self-serve admin tools.',
      showcaseDetail: 'Speed optimization, HTTPS verification, and cross-device QA prior to launch.',
      imageUrl: null,
      gradientClass: 'from-[#0b132b] via-[#1d4ed8] to-[#2563eb]',
    },
    {
      number: '04',
      title: 'Handover & Growth',
      description: 'Visual user manual and analytics setup so your team scales content freely.',
      tags: ['User Manual', 'Analytics Setup'],
      showcaseHeadline: 'Complete visual documentation for full team autonomy.',
      showcaseDetail: 'Walkthrough guides and live analytics configured for ongoing iterations.',
      imageUrl: null,
      gradientClass: 'from-[#172554] via-[#1e40af] to-[#0284c7]',
    },
  ],
  marketing: [
    {
      number: '01',
      title: 'Funnel & Audit',
      description: 'Map customer intent, buying triggers, and conversion tracking accurately.',
      tags: ['Audience Map', 'Tracking Audit'],
      showcaseHeadline: 'Audience segments and clean event tracking diagnosed first.',
      showcaseDetail: 'Pinpointing conversion leaks and commercial search intent prior to media spend.',
      imageUrl: null,
      gradientClass: 'from-[#1e1b4b] via-[#312e81] to-[#6344f5]',
    },
    {
      number: '02',
      title: 'Campaign Strategy',
      description: 'Structure ad budgets around qualified leads rather than vanity clicks.',
      tags: ['Channel Plan', 'Keyword & Hooks'],
      showcaseHeadline: 'Disciplined media plans centered on unit economics.',
      showcaseDetail: 'Keyword intent clusters, Meta audience hooks, and offer-to-funnel allocation.',
      imageUrl: null,
      gradientClass: 'from-[#0f172a] via-[#3b0764] to-[#7b61ff]',
    },
    {
      number: '03',
      title: 'Creatives & Launch',
      description: 'Pair ad visuals directly with dedicated landing pages for seamless conversion.',
      tags: ['Ad Creatives', 'Landing Sync'],
      showcaseHeadline: 'Aligned social creatives matched directly with offer pages.',
      showcaseDetail: 'Consistent promise from ad impression to checkout or lead submission.',
      imageUrl: null,
      gradientClass: 'from-[#172554] via-[#4c1d95] to-[#6366f1]',
    },
    {
      number: '04',
      title: 'Optimize & Scale',
      description: 'Review weekly conversion signals, cut waste, and scale winning funnels.',
      tags: ['ROAS Tuning', 'Monthly Insights'],
      showcaseHeadline: 'Clear weekly visual insights and disciplined budget scaling.',
      showcaseDetail: 'Doubling down on top-converting angles while protecting blended CPA.',
      imageUrl: null,
      gradientClass: 'from-[#111827] via-[#4338ca] to-[#245bdb]',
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
      name: 'Channel Launch',
      cadence: 'Focused Foundation',
      summary: 'Clean setup of your first paid acquisition channel with verified tracking and offer alignment.',
      features: [
        'Pixel, GA4 & conversion audit',
        'Meta or Google Search setup',
        'Core audience & keyword structure',
        'Initial campaign performance report',
      ],
      to: '/contact?service=Performance+Marketing',
    },
    {
      name: 'Performance Growth',
      cadence: 'Most Popular · Retainer',
      summary: 'Ongoing multi-channel paid acquisition and creative testing tailored around ROAS and CPA.',
      features: [
        'Meta Ads & Google Search management',
        'Dedicated offer page alignment',
        'Weekly creative & bid testing',
        'Visual monthly playbook & reporting',
      ],
      to: '/contact?service=Performance+Marketing',
      featured: true,
    },
    {
      name: 'Full-Funnel Scale',
      cadence: 'Growth Partnership',
      summary: 'Combined paid media scaling, landing page CRO sprints, and cross-channel attribution.',
      features: [
        'Cross-channel demand expansion',
        'Dedicated CRO landing sprints',
        'Server-side conversion tracking',
        'Weekly executive growth reviews',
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
    title: 'Web Development & Performance Marketing',
    text: 'Two focused disciplines built to clarify your message, attract qualified demand, and drive measurable growth.',
  },
  offerings: [
    {
      number: '01',
      eyebrow: 'WEB DEVELOPMENT',
      title: 'Build the digital foundation your business deserves.',
      description: 'We plan, design, and develop websites that clarify your value, strengthen credibility, and move people toward action.',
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
      title: 'Create demand with more intelligent advertising.',
      description: 'Paid media systems designed around audience relevance, commercial intent, and continuous learning.',
      linkLabel: 'Explore Performance Marketing',
      to: '/services#performance-marketing',
      features: [
        'Meta Ads strategy',
        'Google Search campaigns',
        'Audience & keyword research',
        'Creative testing',
        'Landing page alignment',
        'Reporting & optimization',
      ],
    },
  ],
  connectedGrowth: {
    eyebrow: 'CONNECTED GROWTH',
    title: 'One system. Every part working harder.',
    text: 'Advertising creates the right attention. The website turns it into action. Optimization makes the entire system better over time.',
    nodes: [
      { title: 'ADVERTISING', subtitle: 'Qualified attention' },
      { title: 'EXPERIENCE', subtitle: 'Clear, relevant journeys' },
      { title: 'OPTIMIZATION', subtitle: 'Measured improvement' },
    ],
  },
  connectedGrowthByCategory: SERVICES_CONNECTED_GROWTH_DEFAULT,
  processByCategory: SERVICES_PROCESS_DEFAULT,
  plansByCategory: SERVICES_PLANS_DEFAULT,
  portfolioProof: SERVICES_PORTFOLIO_PROOF_DEFAULT,
  ctaTitle: "Let's design a smarter path to growth.",
}
