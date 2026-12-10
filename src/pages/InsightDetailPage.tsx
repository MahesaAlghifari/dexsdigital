import { Link, useLoaderData } from 'react-router'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeInsightDetail, localizeReadTimeLabel, useLanguage } from '@/i18n'
import type { InsightDetail } from '@/types'
import { getAuthorInitials, resolveReadTime } from '@/utils/insightMeta'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { InsightArticleCard } from '@/components/insights/InsightArticleCard'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'
import { ReadingProgressBar } from '@/components/ui/ReadingProgressBar'
import { SectionTitle } from '@/components/ui/SectionTitle'
import NotFoundPage from './NotFoundPage'

export default function InsightDetailPage() {
  const rawArticle = useLoaderData() as InsightDetail | null
  const { lang, t } = useLanguage()
  const article = rawArticle ? localizeInsightDetail(rawArticle, lang) : null
  usePageMeta(
    article ? `${article.title} | Dexs Digital` : t.meta.notFound.title,
    article?.excerpt,
    { ogImage: article?.coverImageUrl ? resolveMediaUrl(article.coverImageUrl) : undefined },
  )
  const { copied, copy } = useCopyFeedback()

  if (!article) {
    return <NotFoundPage />
  }

  const authorName = article.authorName || 'Dexs Editorial Team'
  const authorRole = article.authorRole || 'Strategy & Growth Team'
  const readTime = localizeReadTimeLabel(
    resolveReadTime(article.readTime, article.bodyBlocks, article.excerpt),
    lang,
  )
  const headingBlocks = article.bodyBlocks.filter((block) => block.type === 'heading')
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${t.insights.shareWhatsappPrefix} "${article.title}"${shareUrl ? ` — ${shareUrl}` : ''}`)}`

  return (
    <>
      <ReadingProgressBar />

      <section className="surface-dark relative overflow-hidden bg-navy py-14 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-none bg-[#245bdb]/26 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-none bg-[#7b61ff]/18 blur-[110px]"
        />

        <div className="shell relative z-10 max-w-[960px]">
          <Link
            to="/insights"
            className="inline-flex min-h-10 items-center gap-2 rounded-none bg-white/10 px-4 text-xs font-semibold text-white/90 transition hover:bg-white/18"
          >
            ← {t.insights.backToInsights}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded-none bg-blue px-3.5 py-1 text-[11px] font-semibold text-white">
              {article.category}
            </span>
            <span className="rounded-none bg-white/12 px-3.5 py-1 text-[11px] font-semibold text-white">
              {readTime}
            </span>
            <span className="rounded-none bg-white/12 px-3.5 py-1 text-[11px] font-medium text-white/85">
              {article.date}
            </span>
          </div>

          <h1 className="mt-5 font-display text-[32px] leading-[1.08] font-extrabold tracking-[-0.03em] text-white sm:text-[50px]">
            {article.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">{article.excerpt}</p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-none border border-white/12 bg-white/10 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-none bg-blue font-display text-sm font-bold text-white">
                {getAuthorInitials(authorName)}
              </span>
              <div>
                <p className="font-display text-sm font-bold text-white">{authorName}</p>
                <p className="text-xs text-white/75">{authorRole}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void copy(shareUrl)}
                className="inline-flex min-h-10 items-center rounded-none bg-white/15 px-4 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                {copied ? t.insights.linkCopied : t.insights.copyLink}
              </button>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-none bg-[#25D366] px-4 text-xs font-semibold text-white transition hover:bg-[#1fb857]"
              >
                {t.insights.shareWhatsapp}
              </a>
              <span className="sr-only" aria-live="polite">
                {copied ? t.insights.linkCopiedAria : ''}
              </span>
            </div>
          </div>
        </div>
      </section>

      {article.coverImageUrl && (
        <section className="shell relative z-20 -mt-6 max-w-[960px] pt-8 sm:pt-10">
          <div className="aspect-video overflow-hidden rounded-none bg-ice shadow-xl">
            <img
              src={resolveMediaUrl(article.coverImageUrl)}
              alt={article.title}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        </section>
      )}

      <section className="shell max-w-[820px] py-14 sm:py-20">
        {headingBlocks.length >= 2 && (
          <nav aria-label="In this article" className="mb-12 rounded-none bg-ice p-4 sm:p-5">
            <span className="block text-[11px] font-semibold tracking-[0.14em] text-blue uppercase">
              {t.insights.inThisArticle}
            </span>
            <div className="mt-3 flex flex-wrap gap-2">
              {headingBlocks.map((block) => (
                <a
                  key={block.id}
                  href={`#${block.id}`}
                  className="inline-flex min-h-9 items-center rounded-none border border-line/60 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy transition hover:border-blue hover:text-blue"
                >
                  {block.text}
                </a>
              ))}
            </div>
          </nav>
        )}

        <div>
          {article.bodyBlocks.map((block) => {
            if (block.type === 'lead') {
              return (
                <p key={block.id} className="text-xl leading-relaxed font-medium text-navy sm:text-2xl">
                  {block.text}
                </p>
              )
            }
            if (block.type === 'heading') {
              return (
                <h2
                  key={block.id}
                  id={block.id}
                  className="mt-14 mb-4 scroll-mt-24 font-display text-2xl font-bold text-navy sm:text-3xl"
                >
                  {block.text}
                </h2>
              )
            }
            if (block.type === 'quote') {
              return (
                <blockquote
                  key={block.id}
                  className="my-10 rounded-none border-l-4 border-blue bg-ice p-6 font-display text-xl leading-[1.45] font-semibold text-navy sm:p-8 sm:text-2xl"
                >
                  {block.text}
                </blockquote>
              )
            }
            return (
              <p key={block.id} className="mt-5 text-base leading-[1.8] text-slate sm:text-[17px]">
                {block.text}
              </p>
            )
          })}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-none bg-ice p-7 sm:flex-row sm:items-center sm:p-9">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-none bg-soft font-display text-base font-bold text-blue">
              {getAuthorInitials(authorName)}
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-navy">
                {t.insights.writtenByPrefix} {authorName}
              </h3>
              <p className="text-xs font-semibold text-blue">{authorRole}</p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate">{t.insights.authorBio}</p>
            </div>
          </div>

          <Button to="/contact" className="shrink-0">
            {t.insights.discussTopic} <ArrowIcon />
          </Button>
        </div>
      </section>

      {article.related.length > 0 && (
        <section className="bg-ice/60 py-16 lg:py-24">
          <div className="shell">
            <SectionTitle eyebrow={t.insights.keepReading} title={t.insights.relatedTitle} />
            <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-8">
              {article.related.map((item, i) => (
                <InsightArticleCard key={item.slug} article={item} index={i} headingTag="h3" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
