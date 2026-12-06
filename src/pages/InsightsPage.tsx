import { useEffect, useRef, useState } from 'react'
import { useLoaderData, useNavigation, useSearchParams } from 'react-router'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { InsightArticle } from '@/types'
import { InsightArticleCard } from '@/components/insights/InsightArticleCard'
import { CtaSection } from '@/components/ui/CtaSection'
import { SubpageHero } from '@/components/ui/SubpageHero'

export default function InsightsPage() {
  usePageMeta('Insights | Dexs Digital')
  useAutoIntroScroll('insights-mvp')
  const articles = useLoaderData() as InsightArticle[]
  const [searchParams, setSearchParams] = useSearchParams()

  const categories = ['All', ...new Set(articles.map((a) => a.category))]
  const rawCategory = searchParams.get('category') ?? 'All'
  const activeCategory = categories.includes(rawCategory) ? rawCategory : 'All'

  const filtered = activeCategory === 'All' ? articles : articles.filter((a) => a.category === activeCategory)
  const navigation = useNavigation()
  const resultsRef = useRef<HTMLElement>(null)
  const pendingScrollRef = useRef(false)
  const [scrollTick, setScrollTick] = useState(0)

  useEffect(() => {
    if (!pendingScrollRef.current || navigation.state !== 'idle') return
    const timer = window.setTimeout(() => {
      pendingScrollRef.current = false
      const el = resultsRef.current
      if (!el) return
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 88)
      window.scrollTo({ top, behavior: 'smooth' })
    }, 50)
    return () => window.clearTimeout(timer)
  }, [scrollTick, navigation.state])

  function selectCategory(category: string) {
    pendingScrollRef.current = true
    if (category === 'All') {
      setSearchParams({}, { preventScrollReset: true })
    } else {
      setSearchParams({ category }, { preventScrollReset: true })
    }
    setScrollTick((n) => n + 1)
  }

  return (
    <>
      <SubpageHero
        pattern="insights"
        eyebrow="INSIGHTS"
        title="Perspectives on digital growth."
        text="Clear thinking on websites, advertising, conversion, and the systems that connect them."
      />

      <section id="insights-mvp" ref={resultsRef} className="shell scroll-mt-24 pt-6 pb-16 lg:pt-8 lg:pb-24">
        <div className="mb-12 flex flex-wrap justify-center gap-2.5" role="group" aria-label="Filter insights by category">
          {categories.map((category) => {
            const isActive = category === activeCategory
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectCategory(category)}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-navy bg-navy text-white'
                    : 'border-line bg-white text-navy hover:border-navy hover:bg-navy hover:text-white'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-ice p-10 text-center">
            <p className="text-sm text-slate">No insights found in this category.</p>
            <button
              type="button"
              onClick={() => selectCategory('All')}
              className="mt-5 inline-flex min-h-11 items-center rounded-full border border-navy bg-navy px-5 text-xs font-semibold text-white hover:bg-blue"
            >
              Show all articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-8">
            {filtered.map((article, i) => (
              <InsightArticleCard key={article.slug} article={article} index={i} />
            ))}
          </div>
        )}
      </section>

      <CtaSection title="Better questions lead to better growth." />
    </>
  )
}
