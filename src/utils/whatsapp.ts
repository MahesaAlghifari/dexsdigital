/** Normalize phone/WhatsApp input into canonical international digits (defaults leading 0 to 62). */
export function normalizeWhatsAppNumber(input?: string | null): string {
  const digits = (input ?? '').replace(/[^\d]/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`
  }
  return digits
}

/** Build a clickable wa.me URL with optional prefilled greeting message, or null when unset/too short. */
export function buildWhatsAppUrl(number?: string | null, message?: string | null): string | null {
  const normalized = normalizeWhatsAppNumber(number)
  if (!normalized || normalized.length < 6) return null
  const base = `https://wa.me/${normalized}`
  const cleanMessage = (message ?? '').trim()
  return cleanMessage ? `${base}?text=${encodeURIComponent(cleanMessage)}` : base
}

/** Format normalized WhatsApp number for readable UI labels (e.g. +6281200000000). */
export function formatWhatsAppDisplay(number?: string | null): string {
  const normalized = normalizeWhatsAppNumber(number)
  if (!normalized) return ''
  return `+${normalized}`
}
