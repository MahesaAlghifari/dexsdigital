export function resolveMediaUrl(url?: string | null): string {
  if (!url) return ''
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (/^(https?:|data:|blob:|\/\/)/i.test(trimmed)) return trimmed
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  if (base && cleanPath.startsWith(`${base}/`)) return cleanPath
  return `${base}${cleanPath}`
}
