import { useEffect } from 'react'

const DEFAULT_DESCRIPTION =
  'Dexs Digital combines digital strategy, web development, and performance marketing to help businesses grow.'

export interface PageMetaOptions {
  noIndex?: boolean
  ogImage?: string | null
  canonicalPath?: string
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

function resolveCanonicalUrl(canonicalPath?: string): string {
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
  const ogImage = options?.ogImage
  const canonicalPath = options?.canonicalPath

  useEffect(() => {
    const resolvedDesc = description?.trim() || DEFAULT_DESCRIPTION
    const canonicalUrl = resolveCanonicalUrl(canonicalPath)
    const imageUrl = resolveOgImageUrl(ogImage)

    document.title = title
    upsertMeta('name', 'description', resolvedDesc)
    upsertMeta('property', 'og:title', title)
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('property', 'og:description', resolvedDesc)
    upsertMeta('name', 'twitter:description', resolvedDesc)
    upsertMeta('property', 'og:url', canonicalUrl)
    upsertMeta('property', 'og:image', imageUrl)
    upsertMeta('name', 'twitter:image', imageUrl)
    upsertCanonical(canonicalUrl)

    if (typeof noIndex === 'boolean') {
      syncRobotsMeta(noIndex)
    }
  }, [title, description, noIndex, ogImage, canonicalPath])
}
