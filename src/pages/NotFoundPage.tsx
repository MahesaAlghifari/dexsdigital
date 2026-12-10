import { usePageMeta } from '@/hooks/usePageMeta'
import { useLanguage } from '@/i18n'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'

export default function NotFoundPage() {
  const { t } = useLanguage()
  usePageMeta(t.meta.notFound.title)

  return (
    <section className="shell py-28 lg:py-40">
      <p className="mb-6 text-xs font-semibold tracking-[0.15em] text-blue">404</p>
      <h1 className="mb-12 text-[clamp(44px,6vw,70px)]">{t.system.notFoundTitle}</h1>
      <Button to="/">
        {t.system.returnHome} <ArrowIcon />
      </Button>
    </section>
  )
}
