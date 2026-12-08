import type { AboutTeamMember, HomePillarItem } from '@/types'

export const OFFICIAL_FOUNDER_ROLE = 'Founder & CEO Dexs Digital'
export const OFFICIAL_CONTACT_EMAIL = 'dexsinfo@dexsdigital.com'
export const OFFICIAL_WHATSAPP_NUMBER = '6285117625951'

const LEGACY_FOUNDER_ROLES = new Set([
  'ceo founder dexs digital',
  'ceo & founder, dexs digital',
  'ceo & founder dexs digital',
  'web platform & custom cms engagement',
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
  return source.map((member) => {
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
}
