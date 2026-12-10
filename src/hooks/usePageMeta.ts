import { useEffect } from 'react'
import type { InsightRobotsDirective } from '@/types'

const DEFAULT_DESCRIPTION =
  'Dexs Digital combines digital strategy, web development, and performance marketing to help businesses grow.'

export interface PageMetaOptions {
  noIndex?: boolean
  robotsDirective?: InsightRobotsDirective
  ogImage?: string | null
  ogTitle?: string
  ogDescription?: string
  ogType?: 'website' | 'article'
  canonicalPath?: string
  canonicalUrl?: string
  jsonLdSchemas?: Array<Record<string, unknown>>
}

function upsertMeta(attrName: 'name' | 'property', attrVal: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrVal}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrVal)
    document.head.appendChild(el)
  }
  el.content = content
}

function upsertCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = href
}

function resolveCanonicalUrl(canonicalUrl?: string, canonicalPath?: string): string {
  const custom = canonicalUrl?.trim()
  if (custom) {
    if (/^https?:\/\//i.test(custom)) return custom
    const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
    const cleanPath = custom.startsWith('/') ? custom : `/${custom}`
    return `${window.location.origin}${base}${cleanPath}`
  }
  if (!canonicalPath) {
    return `${window.location.origin}${window.location.pathname}`
  }
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`
  return `${window.location.origin}${base}${cleanPath}`
}

function resolveOgImageUrl(ogImage?: string | null): string {
  const trimmed = ogImage?.trim()
  if (trimmed) {
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
    return `${window.location.origin}${base}${cleanPath}`
  }
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  return `${window.location.origin}${base}/og-image.png`
}

export function syncRobotsMeta(noIndex: boolean) {
  upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow')
}

export function usePageMeta(
  title: string,
  description: string = DEFAULT_DESCRIPTION,
  options?: PageMetaOptions,
) {
  const noIndex = options?.noIndex
  const robotsDirective = options?.robotsDirective
  const ogImage = options?.ogImage
  const ogTitle = options?.ogTitle
  const ogDescription = options?.ogDescription
  const ogType = options?.ogType ?? 'website'
  const canonicalPath = options?.canonicalPath
  const canonicalUrlOption = options?.canonicalUrl
  const jsonLdSerialized = options?.jsonLdSchemas?.length
    ? JSON.stringify(options.jsonLdSchemas)
    : ''

  useEffect(() => {
    const resolvedDesc = description?.trim() || DEFAULT_DESCRIPTION
    const resolvedOgTitle = ogTitle?.trim() || title
    const resolvedOgDesc = ogDescription?.trim() || resolvedDesc
    const canonicalUrl = resolveCanonicalUrl(canonicalUrlOption, canonicalPath)
    const imageUrl = resolveOgImageUrl(ogImage)

    document.title = title
    upsertMeta('name', 'description', resolvedDesc)
    upsertMeta('property', 'og:type', ogType)
    upsertMeta('property', 'og:title', resolvedOgTitle)
    upsertMeta('name', 'twitter:title', resolvedOgTitle)
    upsertMeta('property', 'og:description', resolvedOgDesc)
    upsertMeta('name', 'twitter:description', resolvedOgDesc)
    upsertMeta('property', 'og:url', canonicalUrl)
    upsertMeta('property', 'og:image', imageUrl)
    upsertMeta('name', 'twitter:image', imageUrl)
    upsertCanonical(canonicalUrl)

    if (robotsDirective) {
      upsertMeta('name', 'robots', robotsDirective)
    } else if (typeof noIndex === 'boolean') {
      syncRobotsMeta(noIndex)
    }
  }, [
    title,
    description,
    noIndex,
    robotsDirective,
    ogImage,
    ogTitle,
    ogDescription,
    ogType,
    canonicalPath,
    canonicalUrlOption,
  ])

  useEffect(() => {
    const existing = document.querySelectorAll('script[data-dexs-jsonld="true"]')
    existing.forEach((node) => node.remove())

    if (!jsonLdSerialized) {
      return undefined
    }

    const parsed = JSON.parse(jsonLdSerialized) as Array<Record<string, unknown>>
    const inserted: HTMLScriptElement[] = []

    for (const schema of parsed) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute('data-dexs-jsonld', 'true')
      script.text = JSON.stringify(schema)
      document.head.appendChild(script)
      inserted.push(script)
    }

    return () => {
      inserted.forEach((node) => node.remove())
    }
  }, [jsonLdSerialized])
}
