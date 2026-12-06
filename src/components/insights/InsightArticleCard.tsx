import { Link } from 'react-router'
import type { InsightArticle } from '@/types'
import { getAuthorInitials, resolveReadTime } from '@/utils/insightMeta'
import { ArrowIcon } from '@/components/ui/ArrowIcon'

export function InsightArticleCard({
  article,
  index,
  headingTag = 'h2',
}: {
  article: InsightArticle
  index: number
  headingTag?: 'h2' | 'h3'
}) {
  const authorName = article.authorName || 'Dexs Editorial Team'
  const readTime = resolveReadTime(article.readTime, undefined, article.excerpt)
  const Heading = headingTag

  return (
    <Link
      to={`/insights/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line/65 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className={`relative h-60 overflow-hidden bg-soft thumb-${index % 4} sm:h-64`}>
        {article.coverImageUrl && (
          <img
            src={article.coverImageUrl}
            alt={article.title}
            className="cover-zoom-img h-full w-full object-cover"
            loading="lazy"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy/35 via-navy/10 to-transparent"
        />
        <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-navy shadow-xs">
          {article.category}
        </span>
        <span className="absolute top-4 right-4 rounded-full bg-navy/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
          {readTime}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <Heading className="font-display text-xl leading-snug font-bold text-navy transition-colors group-hover:text-blue sm:text-2xl">
          {article.title}
        </Heading>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate">{article.excerpt}</p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/60 pt-5 mt-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-display text-xs font-bold text-blue">
              {getAuthorInitials(authorName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-navy">{authorName}</p>
              <p className="truncate text-[11px] text-slate">{article.date}</p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-blue transition-all group-hover:gap-2.5">
            Read <ArrowIcon className="w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
