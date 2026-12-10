import type { ContentBlock, InsightArticle } from '@/types'

export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    slug: 'website-beyond-brochure',
    category: 'Digital Strategy',
    date: '06 May 2025',
    title: 'Why Your Website Is More Than Just a Digital Brochure.',
    excerpt: 'The strategic role your website plays across trust, demand, and long-term business growth.',
    authorName: 'Mahesa Pratama',
    authorRole: 'Web Engineering Lead',
    readTime: '5 min read',
    seo: {
      focusKeyword: 'business website',
      relatedKeywords: ['digital experience', 'website conversion'],
      seoTitle: 'Why Your Business Website Drives Long-Term Growth',
      metaDescription:
        'Discover why a strategic business website is more than a digital brochure and how clarity, UX, and analytics turn visitors into qualified client leads.',
      coverImageAlt: 'Ilustrasi strategi website bisnis modern Dexs Digital untuk membangun kepercayaan klien',
      robots: 'index, follow',
      schemaType: 'Article+FAQ',
      faqItems: [
        {
          question: 'Why is a business website more than just a digital brochure?',
          answer:
            'A well-built business website actively builds credibility, explains your offer clearly, captures leads, and connects visitor analytics directly to sales growth.',
        },
        {
          question: 'When should a company redesign or upgrade its website?',
          answer:
            'When traffic grows from ads or search but visitors rarely inquire, or when your current site fails to communicate your positioning clearly on mobile.',
        },
      ],
    },
  },
  {
    slug: 'landing-pages-convert',
    category: 'Conversion Optimization',
    date: '22 April 2025',
    title: 'What Makes a Landing Page Convert?',
    excerpt: 'A practical look at message clarity, hierarchy, relevance, and momentum.',
    authorName: 'Raka Wijaya',
    authorRole: 'UX & Conversion Strategist',
    readTime: '4 min read',
    seo: {
      focusKeyword: 'landing page',
      relatedKeywords: ['conversion optimization', 'message clarity'],
      seoTitle: 'What Makes a High-Converting Landing Page? | Dexs',
      metaDescription:
        'Learn what makes a landing page convert effectively through strong message hierarchy, fast mobile loading, social proof, and frictionless inquiry CTAs.',
      coverImageAlt: 'Desain struktur landing page dengan konversi tinggi untuk kampanye digital',
      robots: 'index, follow',
      schemaType: 'Article',
    },
  },
  {
    slug: 'paid-advertising-metrics',
    category: 'Performance Marketing',
    date: '09 April 2025',
    title: 'Understanding the Metrics Behind Paid Advertising.',
    excerpt: 'How to connect campaign metrics to commercial outcomes that matter.',
    authorName: 'Nadia Kusuma',
    authorRole: 'Performance Marketing Lead',
    readTime: '6 min read',
    seo: {
      focusKeyword: 'paid advertising',
      relatedKeywords: ['campaign metrics', 'ROAS', 'cost per lead'],
      seoTitle: 'Paid Advertising Metrics That Drive Real Business ROI',
      metaDescription:
        'Understand the paid advertising metrics that actually matter beyond clicks, from cost per qualified lead to ROAS and landing page conversion alignment.',
      coverImageAlt: 'Grafik evaluasi performa iklan berbayar Meta Ads dan Google Ads',
      robots: 'index, follow',
      schemaType: 'Article',
    },
  },
  {
    slug: 'design-and-performance',
    category: 'Website & UX',
    date: '27 March 2025',
    title: 'Why Design and Performance Should Work Together.',
    excerpt: 'Beautiful interfaces are only valuable when they make decisions easier.',
    authorName: 'Mahesa Pratama',
    authorRole: 'Web Engineering Lead',
    readTime: '5 min read',
    seo: {
      focusKeyword: 'design and performance',
      relatedKeywords: ['UX clarity', 'website speed'],
      seoTitle: 'Why Web Design and Performance Must Work Together',
      metaDescription:
        'See how combining crisp visual hierarchy with fast technical performance removes buyer friction and elevates brand trust across desktop and mobile devices.',
      coverImageAlt: 'Kolaborasi desain UI/UX bersih dan kecepatan performa website',
      robots: 'index, follow',
      schemaType: 'Article',
    },
  },
  {
    slug: 'website-growth-mistakes',
    category: 'Business & Technology',
    date: '12 March 2025',
    title: 'Common Website Mistakes That Affect Business Growth.',
    excerpt: 'Five avoidable issues that weaken digital credibility and conversion.',
    authorName: 'Dexs Editorial Team',
    authorRole: 'Digital Growth Studio',
    readTime: '4 min read',
    seo: {
      focusKeyword: 'website mistakes',
      relatedKeywords: ['business growth', 'digital credibility'],
      seoTitle: '5 Common Website Mistakes Hurting Business Growth',
      metaDescription:
        'Avoid five common website mistakes that hurt business credibility, slow down mobile visitors, and cost your company valuable inbound leads every month.',
      coverImageAlt: 'Daftar kesalahan umum website bisnis yang menghambat pertumbuhan leads',
      robots: 'index, follow',
      schemaType: 'Article',
    },
  },
]

export const PROTOTYPE_INSIGHT_BLOCKS: ContentBlock[] = [
  {
    id: 'lead',
    type: 'lead',
    text: 'A business website is not a static piece of communication. It is where positioning becomes tangible, where trust is evaluated, and where interest becomes action.',
  },
  { id: 'h-role', type: 'heading', level: 2, text: 'Start with the role, not the pages.' },
  {
    id: 'p-role',
    type: 'paragraph',
    text: 'Before discussing layouts or technology, define what the website must do for the business and its audience. That objective should shape every later decision—from information architecture to measurement.',
  },
  { id: 'h-clarity', type: 'heading', level: 2, text: 'Clarity is a performance advantage.' },
  {
    id: 'p-clarity',
    type: 'paragraph',
    text: 'People should quickly understand what you offer, why it matters, and what to do next. Strong design does not add complexity; it creates order and makes important decisions easier.',
  },
  {
    id: 'q-intent',
    type: 'quote',
    text: '“A high-performing digital experience aligns business intent with audience need.”',
  },
  { id: 'h-evidence', type: 'heading', level: 2, text: 'Connect experience to evidence.' },
  {
    id: 'p-evidence',
    type: 'paragraph',
    text: 'Analytics, user behavior, campaign context, and commercial data should inform ongoing improvements. Launch is not the end of the work. It is the beginning of better information.',
  },
]
