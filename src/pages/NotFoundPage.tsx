import { usePageMeta } from '@/hooks/usePageMeta'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'

export default function NotFoundPage() {
  usePageMeta('Page Not Found | Dexs Digital')

  return (
    <section className="shell py-28 lg:py-40">
      <p className="mb-6 text-xs font-semibold tracking-[0.15em] text-blue">404</p>
      <h1 className="mb-12 text-[clamp(44px,6vw,70px)]">That page isn't here.</h1>
      <Button to="/">
        Return Home <ArrowIcon />
      </Button>
    </section>
  )
}
