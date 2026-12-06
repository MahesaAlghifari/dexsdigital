import type { HomeData, ServicesOverviewData } from '@/types'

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

export const SERVICES_OVERVIEW: ServicesOverviewData = {
  hero: {
    eyebrow: 'SERVICES',
    title: 'Digital solutions designed around business growth.',
    text: 'From high-performing websites to strategic advertising campaigns, we help businesses build stronger digital foundations and achieve measurable outcomes.',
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
  ctaTitle: "Let's design a smarter path to growth.",
}
