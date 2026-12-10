import type {
  AboutTeamMember,
  HomePillarItem,
  HomeTestimonialItem,
  PrincipleItem,
  ServicesOverviewData,
  SocialLink,
} from '@/types'

export const OFFICIAL_FOUNDER_ROLE = 'Founder & CEO Dexs Digital'
export const OFFICIAL_CONTACT_EMAIL = 'dexsinfo@dexsdigital.com'
export const OFFICIAL_WHATSAPP_NUMBER = '6285117625851'

const LEGACY_WHATSAPP_NUMBERS = new Set(['6281200000000', '6285117625951'])

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  { label: 'Instagram', href: '' },
  { label: 'Threads', href: '' },
  { label: 'LinkedIn', href: '' },
  { label: 'TikTok', href: '' },
  { label: 'Facebook', href: '' },
]

export const OFFICIAL_ABOUT_PHILOSOPHY: {
  eyebrow: string
  title: string
  items: PrincipleItem[]
} = {
  eyebrow: 'OUR PHILOSOPHY',
  title: 'Professional, High Integrity, and Best-in-Class Service.',
  items: [
    {
      number: '01',
      title: 'Professional Execution',
      description:
        'Specialist teams executing strategy, web engineering, creative content, and performance ads to rigorous studio standards.',
    },
    {
      number: '02',
      title: 'Integrity & Transparency',
      description:
        'Honest metrics, open real-time reporting, and disciplined budget accountability built on mutual trust.',
    },
    {
      number: '03',
      title: 'Best-in-Class Service',
      description:
        'Responsive communication, tailored digital solutions, and dedicated long-term partner support.',
    },
  ],
}

export const OFFICIAL_HOME_ABOUT_BANNER: HomeTestimonialItem = {
  eyebrow: 'ABOUT DEXS',
  heading: 'DEXS DIGITAL',
  quote:
    'Dexs Digital is a Digital Marketing, Web & Creative Agency uniting strategy, creative content, web engineering, and data-driven advertising into one integrated system focused on qualified leads and measurable growth.',
  author: 'INTEGRATED GROWTH SYSTEM',
  role: 'Strategy · Creative · Web · Paid Ads',
}

const LEGACY_FOUNDER_ROLES = new Set([
  'ceo founder dexs digital',
  'ceo & founder, dexs digital',
  'ceo & founder dexs digital',
  'web platform & custom cms engagement',
])

const LEGACY_BANNER_EYEBROWS = new Set(['founder say', 'partners say'])
const LEGACY_PHILOSOPHY_TITLES = new Set([
  'simple principles. serious standards.',
  'transparent, measurable, and result-oriented.',
])

const OFFICIAL_PILLAR_IDS = new Set([
  'meta-ads',
  'google-ads',
  'commercial-paid',
  'web-development',
  'seo-geo',
  'ads-creative',
])

const LEGACY_ABOUT_CAPABILITIES = new Set([
  'digital strategy',
  'experience design',
  'conversion optimization',
  'analytics & insight',
  'brand & market audit',
  'web development & cro',
  'creative content & short-form video',
  'meta & google performance ads',
  'funnel & retargeting optimization',
  'transparent analytics & reporting',
])

/** Normalize legacy Founder role variants into the official studio title. */
export function normalizeFounderRole(role?: string | null): string {
  const clean = (role ?? '').trim()
  if (!clean) return OFFICIAL_FOUNDER_ROLE
  return LEGACY_FOUNDER_ROLES.has(clean.toLowerCase()) ? OFFICIAL_FOUNDER_ROLE : clean
}

/** Normalize homepage pillars when Supabase JSONB still holds deprecated capability IDs. */
export function normalizeHomePillars(
  pillars: HomePillarItem[] | undefined | null,
  fallback: HomePillarItem[],
): HomePillarItem[] {
  if (!Array.isArray(pillars) || pillars.length === 0) return fallback
  const hasAllOfficial =
    pillars.length === fallback.length && pillars.every((item) => OFFICIAL_PILLAR_IDS.has(item.id))
  return hasAllOfficial ? pillars : fallback
}

/** Normalize About capabilities array when Supabase JSONB still holds deprecated labels. */
export function normalizeAboutCapabilities(
  capabilities: string[] | undefined | null,
  fallback: string[],
): string[] {
  if (!Array.isArray(capabilities) || capabilities.length === 0) return fallback
  const hasLegacy = capabilities.some((item) => LEGACY_ABOUT_CAPABILITIES.has(item.trim().toLowerCase()))
  return hasLegacy ? fallback : capabilities
}

const TEAM_IMAGE_REMAP: Record<string, string> = {
  '/media/team/falva-putra.webp': '/media/team/falva-fidellilah.webp',
  '/media/team/aditya-putra.webp': '/media/team/aditya-maulana.webp',
}

/** Normalize About team members (legacy Founder role + updated Falva & Aditya names/assets). */
export function normalizeAboutTeamMembers(
  members: AboutTeamMember[] | undefined | null,
  fallback: AboutTeamMember[],
): AboutTeamMember[] {
  const source = Array.isArray(members) && members.length > 0 ? members : fallback
  const mapped = source.map((member) => {
    const cleanName = member.name.trim()
    const upperName = cleanName.toUpperCase()
    const mappedName =
      upperName === 'FALVA PUTRA'
        ? 'FALVA FIDELLILAH'
        : upperName === 'ADITYA PUTRA'
          ? 'ADITYA MAULANA'
          : member.name
    const rawImg = (member.imageUrl ?? '').trim()
    const mappedImageUrl =
      TEAM_IMAGE_REMAP[rawImg] ??
      (upperName === 'FALVA PUTRA' || upperName === 'FALVA FIDELLILAH'
        ? rawImg === '/media/team/falva-putra.webp' || !rawImg
          ? '/media/team/falva-fidellilah.webp'
          : rawImg
        : upperName === 'ADITYA PUTRA' || upperName === 'ADITYA MAULANA'
          ? rawImg === '/media/team/aditya-putra.webp' || !rawImg
            ? '/media/team/aditya-maulana.webp'
            : rawImg
          : rawImg)
    return {
      ...member,
      name: mappedName,
      role: normalizeFounderRole(member.role),
      imageUrl: mappedImageUrl,
    }
  })

  const hasCfo = mapped.some(
    (m) =>
      m.name.trim().toUpperCase() === 'WAHYU HANDOKO' ||
      (m.imageUrl ?? '').trim() === '/media/team/wahyu-handoko.webp',
  )
  if (!hasCfo) {
    const cfoMember: AboutTeamMember = {
      name: 'WAHYU HANDOKO',
      role: 'Chief Finance Officer Dexs',
      imageUrl: '/media/team/wahyu-handoko.webp',
    }
    const ceoIdx = mapped.findIndex((m) => m.name.trim().toUpperCase().includes('AFRIZAR'))
    const insertAt = ceoIdx >= 0 ? ceoIdx + 1 : Math.min(1, mapped.length)
    mapped.splice(insertAt, 0, cfoMember)
  }

  return mapped
}

const LEGACY_BANNER_AUTHORS = new Set(['afrizar kumar', 'founder & product lead'])
const LEGACY_PHILOSOPHY_ITEM_TITLES = new Set([
  'clarity over complexity.',
  'results-oriented focus beyond vanity traffic.',
])

/** Normalize Homepage banner section from legacy Founder/Partners Say into About Dexs. */
export function normalizeHomeAboutBanner(
  items: HomeTestimonialItem[] | undefined | null,
): HomeTestimonialItem {
  const raw = Array.isArray(items) && items.length > 0 ? items[0] : null
  if (!raw) return OFFICIAL_HOME_ABOUT_BANNER

  const eyeLower = (raw.eyebrow ?? '').trim().toLowerCase()
  const authorLower = (raw.author ?? '').trim().toLowerCase()
  if (!eyeLower || LEGACY_BANNER_EYEBROWS.has(eyeLower) || LEGACY_BANNER_AUTHORS.has(authorLower)) {
    return OFFICIAL_HOME_ABOUT_BANNER
  }

  return {
    ...raw,
    eyebrow: raw.eyebrow.trim() || OFFICIAL_HOME_ABOUT_BANNER.eyebrow,
    heading: raw.heading?.trim() || OFFICIAL_HOME_ABOUT_BANNER.heading,
    quote: raw.quote?.trim() || OFFICIAL_HOME_ABOUT_BANNER.quote,
    author: raw.author?.trim() || OFFICIAL_HOME_ABOUT_BANNER.author,
    role: raw.role?.trim() || OFFICIAL_HOME_ABOUT_BANNER.role,
  }
}

/** Normalize About Philosophy when legacy DB JSONB still holds old slogans or lacks descriptions. */
export function normalizeAboutPhilosophy(
  philosophy: { eyebrow?: string; title?: string; items?: PrincipleItem[] } | undefined | null,
  fallback: { eyebrow: string; title: string; items: PrincipleItem[] } = OFFICIAL_ABOUT_PHILOSOPHY,
): { eyebrow: string; title: string; items: PrincipleItem[] } {
  if (!philosophy) return fallback
  const eyeLower = (philosophy.eyebrow ?? '').trim().toLowerCase()
  const titleLower = (philosophy.title ?? '').trim().toLowerCase()
  const items = Array.isArray(philosophy.items) ? philosophy.items : []
  const hasLegacyItem =
    items.length === 0 ||
    items.some(
      (it) => LEGACY_PHILOSOPHY_ITEM_TITLES.has((it.title ?? '').trim().toLowerCase()) || !(it.description ?? '').trim(),
    )

  if (eyeLower === 'why choose dexs' || !titleLower || LEGACY_PHILOSOPHY_TITLES.has(titleLower) || hasLegacyItem) {
    return fallback
  }

  return {
    eyebrow: 'OUR PHILOSOPHY',
    title: philosophy.title!.trim(),
    items,
  }
}

/** Upgrade empty or legacy placeholder WhatsApp numbers to the official DEXS Digital number. */
export function normalizeWhatsappNumberValue(raw?: string | null): string {
  const digits = (raw ?? '').replace(/[^\d]/g, '')
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
  if (!normalized || LEGACY_WHATSAPP_NUMBERS.has(normalized)) {
    return OFFICIAL_WHATSAPP_NUMBER
  }
  return normalized
}

/** Merge saved social links with the 5 official footer social platforms (IG, Threads, LinkedIn, TikTok, FB). */
export function normalizeSocialLinks(links?: SocialLink[] | null): SocialLink[] {
  const source = Array.isArray(links) ? links : []
  const matchedSourceIndices = new Set<number>()

  const merged = DEFAULT_SOCIAL_LINKS.map((def) => {
    const defKey = def.label.toLowerCase()
    const matchIdx = source.findIndex((item, idx) => {
      if (matchedSourceIndices.has(idx)) return false
      const itemKey = (item.label ?? '').trim().toLowerCase()
      return itemKey === defKey || itemKey.includes(defKey)
    })
    if (matchIdx !== -1) {
      matchedSourceIndices.add(matchIdx)
      return { label: def.label, href: (source[matchIdx]?.href ?? '').trim() }
    }
    return { ...def }
  })

  const extras = source
    .filter((_, idx) => !matchedSourceIndices.has(idx))
    .filter((item) => (item.label ?? '').trim().length > 0)
    .map((item) => ({ label: item.label.trim(), href: (item.href ?? '').trim() }))

  return [...merged, ...extras]
}

const LEGACY_WEB_PLAN_NAMES = new Set([
  'starter landing site',
  'business growth website',
  'custom web platform',
])

/**
 * Upgrade legacy Web Development plan arrays (without price / old template names) to the current
 * STELLAR / PLUS / BISNIS packages while preserving any admin-customized plans & Marketing plans.
 */
export function normalizeServicesData(
  raw: ServicesOverviewData | undefined | null,
  fallback: ServicesOverviewData,
): ServicesOverviewData {
  if (!raw) return fallback

  const fallbackPlans = fallback.plansByCategory ?? { web: [], marketing: [] }
  const fallbackHighlights = fallback.planHighlightsByCategory ?? { web: [], marketing: [] }
  const fallbackDisclaimers = fallback.planDisclaimerByCategory ?? { web: '', marketing: '' }

  const rawWebPlans = raw.plansByCategory?.web
  const isLegacyWebPlans =
    !Array.isArray(rawWebPlans) ||
    rawWebPlans.length === 0 ||
    rawWebPlans.some((plan) => LEGACY_WEB_PLAN_NAMES.has((plan.name ?? '').trim().toLowerCase())) ||
    rawWebPlans.every((plan) => !(plan.price ?? '').trim())

  const webPlans = isLegacyWebPlans ? fallbackPlans.web : rawWebPlans
  const marketingPlans =
    Array.isArray(raw.plansByCategory?.marketing) && raw.plansByCategory.marketing.length > 0
      ? raw.plansByCategory.marketing
      : fallbackPlans.marketing

  const rawWebHighlights = raw.planHighlightsByCategory?.web
  const webHighlights =
    Array.isArray(rawWebHighlights) && rawWebHighlights.length > 0
      ? rawWebHighlights
      : fallbackHighlights.web

  const rawMarketingHighlights = raw.planHighlightsByCategory?.marketing
  const marketingHighlights =
    Array.isArray(rawMarketingHighlights) && rawMarketingHighlights.length > 0
      ? rawMarketingHighlights
      : fallbackHighlights.marketing

  const webDisclaimer =
    raw.planDisclaimerByCategory?.web !== undefined
      ? raw.planDisclaimerByCategory.web
      : fallbackDisclaimers.web
  const marketingDisclaimer =
    raw.planDisclaimerByCategory?.marketing !== undefined
      ? raw.planDisclaimerByCategory.marketing
      : fallbackDisclaimers.marketing

  return {
    ...raw,
    plansByCategory: {
      web: webPlans,
      marketing: marketingPlans,
    },
    planHighlightsByCategory: {
      web: webHighlights,
      marketing: marketingHighlights,
    },
    planDisclaimerByCategory: {
      web: webDisclaimer,
      marketing: marketingDisclaimer,
    },
  }
}
