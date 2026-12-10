import { INSIGHT_ARTICLES, PROTOTYPE_INSIGHT_BLOCKS } from '@/data/insights'
import { hasSupabase, supabase } from '@/lib/supabase'
import type { ContentBlock, InsightArticle, InsightDetail } from '@/types'
import type { Database } from '@/types/database'
import { sanitizeInsightSeoConfig } from '@/utils/insightSeoAnalyzer'

type InsightRow = Database['public']['Tables']['insights']['Row']

function mapInsightRow(row: InsightRow): InsightArticle {
  const seo = sanitizeInsightSeoConfig((row as { seo_config?: unknown }).seo_config)
  return {
    slug: row.slug,
    category: row.category,
    date: row.published_date,
    title: row.title,
    excerpt: row.excerpt,
    tone: seo.tone ?? 'visual-blue',
    coverImageUrl: row.cover_image_url,
    authorName: row.author_name || 'Dexs Editorial Team',
    authorRole: row.author_role || 'Strategy & Growth Team',
    readTime: row.read_time || '4 min read',
    seo,
  }
}

export async function getInsights(): Promise<InsightArticle[]> {
  if (hasSupabase() && supabase) {
    try {
      const { data, error } = await supabase
        .from('insights')
        .select('*')
        .eq('status', 'published')
        .order('sort_order', { ascending: true })

      if (!error && data) {
        return data.map(mapInsightRow)
      }
    } catch {
      // Fall back to static seed articles when Supabase is unreachable or lacks table privileges.
    }
  }

  return INSIGHT_ARTICLES
}

export async function getInsightBySlug(slug: string): Promise<InsightDetail | null> {
  if (hasSupabase() && supabase) {
    try {
      const { data: articleRow, error } = await supabase
        .from('insights')
        .select('*')
        .eq('status', 'published')
        .eq('slug', slug)
        .maybeSingle()

      if (!error) {
        if (!articleRow) {
          return null
        }

        const { data: relatedRows, error: relError } = await supabase
          .from('insights')
          .select('*')
          .eq('status', 'published')
          .neq('slug', slug)
          .order('sort_order', { ascending: true })
          .limit(2)

        if (!relError) {
          const bodyBlocks = Array.isArray(articleRow.body_blocks)
            ? (articleRow.body_blocks as unknown as ContentBlock[])
            : []

          return {
            ...mapInsightRow(articleRow),
            bodyBlocks,
            related: (relatedRows ?? []).map(mapInsightRow),
          }
        }
      }
    } catch {
      // Fall back to static seed article below.
    }
  }

  const article = INSIGHT_ARTICLES.find((item) => item.slug === slug)
  if (!article) return null
  return {
    ...article,
    bodyBlocks: PROTOTYPE_INSIGHT_BLOCKS,
    related: INSIGHT_ARTICLES.filter((item) => item.slug !== article.slug).slice(0, 2),
  }
}
