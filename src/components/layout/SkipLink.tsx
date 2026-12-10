import { useLanguage } from '@/i18n'

export function SkipLink() {
  const { t } = useLanguage()
  return (
    <a href="#main-content" className="skip-link">
      {t.chrome.skipToContent}
    </a>
  )
}
