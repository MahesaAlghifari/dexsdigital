import { Link } from 'react-router'
import { localizeInsightArticle, localizeInsightCategory, useLanguage } from '@/i18n'
import type { InsightArticle } from '@/types'
import { getAuthorInitials, resolveReadTime } from '@/utils/insightMeta'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export function InsightArticleCard({
  article: rawArticle,
  index,
  headingTag = 'h2',
}: {
  article: InsightArticle
  index: number
  headingTag?: 'h2' | 'h3'
}) {
  const { lang, t } = useLanguage()
  const article = localizeInsightArticle(rawArticle, lang)
  const authorName = article.authorName || 'Dexs Editorial Team'
  const readTime = resolveReadTime(article.readTime, undefined, article.excerpt)
  const coverSrc = resolveMediaUrl(article.coverImageUrl)
  const fallbackTone = article.tone ?? article.seo?.tone
  const toneClass = fallbackTone ?? `bg-soft thumb-${index % 4}`
  const Heading = headingTag

  return (
    <Link
      to={`/insights/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-none border-2 border-navy bg-white transition duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0_0_#245bdb]"
    >
      <div className={`relative h-60 overflow-hidden ${coverSrc ? `bg-soft thumb-${index % 4}` : toneClass} sm:h-64`}>
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={article.seo?.coverImageAlt?.trim() || article.title}
            className="cover-zoom-img h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span
              aria-hidden="true"
              className={`h-24 w-24 rounded-none border-[16px] shadow-lg ${
                fallbackTone === 'visual-navy' ? 'border-blue' : 'border-navy/20'
              }`}
            />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy/35 via-navy/10 to-transparent"
        />
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-2">
          <span className="rounded-none bg-navy px-3 py-1 font-display text-[10px] font-bold tracking-[0.1em] text-white uppercase sm:text-[11px] sm:tracking-[0.12em]">
            {localizeInsightCategory(article.category, lang)}
          </span>
          <span className="rounded-none bg-blue px-3 py-1 font-display text-[10px] font-bold tracking-[0.08em] text-white uppercase sm:text-[11px] sm:tracking-[0.1em]">
            {readTime}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <Heading className="font-display text-xl leading-snug font-extrabold text-navy uppercase transition-colors group-hover:text-blue sm:text-2xl">
          {article.title}
        </Heading>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate">{article.excerpt}</p>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t-2 border-navy/15 bg-ice px-6 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-blue font-display text-xs font-bold text-white">
            {getAuthorInitials(authorName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-navy">{authorName}</p>
            <p className="truncate text-[11px] text-slate">{article.date}</p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center font-display text-xs font-bold tracking-[0.12em] text-navy uppercase transition-colors group-hover:text-blue">
          {t.insights.readMore}
        </span>
      </div>
    </Link>
  )
}
