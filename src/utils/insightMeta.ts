import type { ContentBlock } from '@/types'

/** Extract 1–2 uppercase initials from author name (fallback: 'DX'). */
export function getAuthorInitials(name?: string | null): string {
  const cleaned = (name ?? '').trim()
  if (!cleaned) return 'DX'
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0] ?? ''}${words[words.length - 1][0] ?? ''}`.toUpperCase()
}

/** Return explicit readTime or estimate 3–10 min read from article text blocks. */
export function resolveReadTime(readTime?: string | null, blocks?: ContentBlock[], excerpt?: string): string {
  const explicit = (readTime ?? '').trim()
  if (explicit) return explicit
  const textCorpus = [excerpt ?? '', ...(blocks ?? []).map((b) => b.text)].join(' ')
  const words = textCorpus.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(3, Math.min(10, Math.ceil(words / 180) + 2))
  return `${minutes} min read`
}
