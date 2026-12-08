import type { ProjectGalleryImage, ProjectMetric, ProjectMockupStyle, ProjectStackKey } from '@/types'

const VALID_MOCKUP_STYLES = new Set<ProjectMockupStyle>([
  'none',
  'slate-macbook',
  'studio-glass',
  'volcanic-laptop',
  'neon-tablet',
  'graphite-laptop',
])

const VALID_STACK_KEYS = new Set<ProjectStackKey>([
  'typescript',
  'javascript',
  'html5',
  'css3',
  'php',
  'python',
  'sql',
  'go',
  'rust',
  'java',
  'csharp',
  'sass',
  'react',
  'nextjs',
  'tailwindcss',
  'vite',
  'laravel',
  'wordpress',
  'prisma',
  'vuejs',
  'nuxtjs',
  'svelte',
  'astro',
  'express',
  'nestjs',
  'django',
  'shopify',
  'nodejs',
  'supabase',
  'postgresql',
  'vercel',
  'git',
  'mysql',
  'mongodb',
  'redis',
  'firebase',
  'cloudflare',
  'docker',
  'aws',
  'netlify',
  'figma',
  'framer',
  'webflow',
  'sketch',
  'adobe-xd',
  'photoshop',
  'illustrator',
  'canva',
  'meta-ads',
  'google-ads',
  'tiktok-ads',
  'youtube-ads',
  'linkedin-ads',
  'pinterest-ads',
  'shopee-ads',
  'ga4',
  'gtm',
  'looker-studio',
  'hubspot',
  'hotjar',
  'semrush',
  'ahrefs',
  'klaviyo',
  'mailchimp',
  'mixpanel',
])

export function parseStackKeys(raw: unknown): ProjectStackKey[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<ProjectStackKey>()
  const result: ProjectStackKey[] = []
  for (const item of raw) {
    if (typeof item === 'string' && VALID_STACK_KEYS.has(item as ProjectStackKey)) {
      const key = item as ProjectStackKey
      if (!seen.has(key)) {
        seen.add(key)
        result.push(key)
        if (result.length >= 8) break
      }
    }
  }
  return result
}

export function parseGalleryImages(raw: unknown): ProjectGalleryImage[] {
  if (!Array.isArray(raw)) return []
  const result: ProjectGalleryImage[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const candidate = item as { url?: unknown; caption?: unknown; mockupStyle?: unknown }
    if (typeof candidate.url === 'string' && candidate.url.trim()) {
      const style =
        typeof candidate.mockupStyle === 'string' && VALID_MOCKUP_STYLES.has(candidate.mockupStyle as ProjectMockupStyle)
          ? (candidate.mockupStyle as ProjectMockupStyle)
          : undefined
      result.push({
        url: candidate.url.trim(),
        caption: typeof candidate.caption === 'string' && candidate.caption.trim() ? candidate.caption.trim() : undefined,
        ...(style && style !== 'none' ? { mockupStyle: style } : {}),
      })
    }
  }
  return result
}

export function parseMetrics(raw: unknown): ProjectMetric[] {
  if (!Array.isArray(raw)) return []
  const result: ProjectMetric[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const candidate = item as { label?: unknown; value?: unknown; detail?: unknown }
    if (
      typeof candidate.label === 'string' &&
      candidate.label.trim() &&
      typeof candidate.value === 'string' &&
      candidate.value.trim()
    ) {
      result.push({
        label: candidate.label.trim(),
        value: candidate.value.trim(),
        detail: typeof candidate.detail === 'string' && candidate.detail.trim() ? candidate.detail.trim() : undefined,
      })
    }
  }
  return result
}

export function parseDeliverables(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const trimmed = item.trim()
    if (!trimmed || seen.has(trimmed)) continue
    seen.add(trimmed)
    result.push(trimmed)
    if (result.length >= 12) break
  }
  return result
}
