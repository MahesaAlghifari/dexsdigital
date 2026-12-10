import type {
  ContentBlock,
  InsightFaqItem,
  InsightRobotsDirective,
  InsightSchemaType,
  InsightSeoConfig,
  ProjectTone,
} from '@/types'

const VALID_TONES = new Set<ProjectTone>(['visual-blue', 'visual-cream', 'visual-navy', 'visual-violet'])

const VALID_ROBOTS = new Set<InsightRobotsDirective>([
  'index, follow',
  'noindex, follow',
  'index, nofollow',
  'noindex, nofollow',
])

const VALID_SCHEMAS = new Set<InsightSchemaType>(['Article', 'FAQ', 'Article+FAQ'])

export function sanitizeInsightSeoConfig(raw: unknown): InsightSeoConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      tone: 'visual-blue',
      robots: 'index, follow',
      schemaType: 'Article',
      relatedKeywords: [],
      faqItems: [],
    }
  }

  const obj = raw as Record<string, unknown>
  const relatedKeywords = Array.isArray(obj.relatedKeywords)
    ? obj.relatedKeywords.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((s) => s.trim())
    : []

  const faqItems: InsightFaqItem[] = Array.isArray(obj.faqItems)
    ? obj.faqItems
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => ({
          question: typeof item.question === 'string' ? item.question.trim() : '',
          answer: typeof item.answer === 'string' ? item.answer.trim() : '',
        }))
        .filter((item) => item.question.length > 0 || item.answer.length > 0)
    : []

  const robotsRaw = typeof obj.robots === 'string' ? (obj.robots.trim() as InsightRobotsDirective) : 'index, follow'
  const schemaRaw = typeof obj.schemaType === 'string' ? (obj.schemaType.trim() as InsightSchemaType) : 'Article'
  const toneRaw = typeof obj.tone === 'string' ? (obj.tone.trim() as ProjectTone) : 'visual-blue'

  return {
    tone: VALID_TONES.has(toneRaw) ? toneRaw : 'visual-blue',
    focusKeyword: typeof obj.focusKeyword === 'string' ? obj.focusKeyword.trim() : '',
    relatedKeywords,
    seoTitle: typeof obj.seoTitle === 'string' ? obj.seoTitle.trim() : '',
    metaDescription: typeof obj.metaDescription === 'string' ? obj.metaDescription.trim() : '',
    coverImageAlt: typeof obj.coverImageAlt === 'string' ? obj.coverImageAlt.trim() : '',
    ogTitle: typeof obj.ogTitle === 'string' ? obj.ogTitle.trim() : '',
    ogDescription: typeof obj.ogDescription === 'string' ? obj.ogDescription.trim() : '',
    ogImageUrl: typeof obj.ogImageUrl === 'string' && obj.ogImageUrl.trim() ? obj.ogImageUrl.trim() : null,
    canonicalUrl: typeof obj.canonicalUrl === 'string' ? obj.canonicalUrl.trim() : '',
    robots: VALID_ROBOTS.has(robotsRaw) ? robotsRaw : 'index, follow',
    schemaType: VALID_SCHEMAS.has(schemaRaw) ? schemaRaw : 'Article',
    faqItems,
  }
}

export type SeoCheckStatus = 'good' | 'improve' | 'poor'

export interface InsightSeoCheckItem {
  id: string
  group: 'seo' | 'readability'
  status: SeoCheckStatus
  title: string
  detail: string
}

export interface InsightSeoMetrics {
  wordCount: number
  estimatedReadMinutes: number
  headingCount: number
  internalLinkCount: number
  externalLinkCount: number
  seoTitleLength: number
  metaDescLength: number
  keywordCount: number
  keywordDensityPct: number
  relatedHits: number
  longestParagraphWords: number
  avgWordsPerSentence: number
}

export interface InsightSeoAnalysis {
  score: number
  ratingLabel: 'Bagus' | 'Perlu Diperbaiki' | 'Kurang'
  effectiveTitle: string
  effectiveDescription: string
  metrics: InsightSeoMetrics
  checks: InsightSeoCheckItem[]
}

function normalizePhrase(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

function splitWords(value: string): string[] {
  const cleaned = value.trim()
  if (!cleaned) return []
  return cleaned.split(/\s+/).filter(Boolean)
}

function countOccurrences(haystack: string, needle: string): number {
  const cleanHaystack = normalizePhrase(haystack)
  const cleanNeedle = normalizePhrase(needle)
  if (!cleanHaystack || !cleanNeedle) return 0
  let count = 0
  let pos = 0
  while (true) {
    const idx = cleanHaystack.indexOf(cleanNeedle, pos)
    if (idx === -1) break
    count += 1
    pos = idx + cleanNeedle.length
  }
  return count
}

function detectLinks(text: string): { internal: number; external: number } {
  let internal = 0
  let external = 0

  const markdownLinkRe = /\[[^\]]+\]\(([^)]+)\)/g
  let match: RegExpExecArray | null
  while ((match = markdownLinkRe.exec(text)) !== null) {
    const target = match[1].trim()
    if (target.startsWith('/') || target.includes('dexsdigital.com')) {
      internal += 1
    } else if (/^https?:\/\//i.test(target)) {
      external += 1
    }
  }

  const scrubbed = text.replace(markdownLinkRe, ' ')
  const rawUrls = scrubbed.match(/https?:\/\/[^\s)]+/gi) ?? []
  for (const url of rawUrls) {
    if (url.toLowerCase().includes('dexsdigital.com')) {
      internal += 1
    } else {
      external += 1
    }
  }

  const rawInternalPaths = scrubbed.match(/(?:^|\s)(\/(?:services|work|about|insights|contact)(?:\/[a-z0-9-]+)*)/gi) ?? []
  internal += rawInternalPaths.length

  return { internal, external }
}

export interface AnalyzeInsightSeoInput {
  title: string
  slug: string
  excerpt: string
  coverImageUrl?: string | null
  bodyBlocks: ContentBlock[]
  seo?: InsightSeoConfig
}

export function analyzeInsightSeo(input: AnalyzeInsightSeoInput): InsightSeoAnalysis {
  const seo = sanitizeInsightSeoConfig(input.seo)
  const effectiveTitle = (seo.seoTitle || input.title || '').trim()
  const effectiveDescription = (seo.metaDescription || input.excerpt || '').trim()
  const focusKeyword = normalizePhrase(seo.focusKeyword ?? '')
  const relatedKeywords = (seo.relatedKeywords ?? []).map(normalizePhrase).filter(Boolean)

  const blocks = Array.isArray(input.bodyBlocks) ? input.bodyBlocks : []
  const bodyTexts = blocks.map((b) => b.text ?? '')
  const fullBodyText = bodyTexts.join('\n')
  const combinedWordText = [input.title, input.excerpt, fullBodyText].filter(Boolean).join(' ')
  const words = splitWords(fullBodyText)
  const wordCount = words.length > 0 ? words.length : splitWords(combinedWordText).length
  const estimatedReadMinutes = Math.max(1, Math.ceil(wordCount / 180))

  const headingBlocks = blocks.filter((b) => b.type === 'heading' && b.text.trim().length > 0)
  const introBlock =
    blocks.find((b) => b.type === 'lead' && b.text.trim().length > 0) ??
    blocks.find((b) => (b.type === 'paragraph' || b.type === 'quote') && b.text.trim().length > 0)

  const paragraphWordCounts = blocks
    .filter((b) => b.type === 'paragraph' || b.type === 'lead')
    .map((b) => splitWords(b.text).length)
  const longestParagraphWords = paragraphWordCounts.length ? Math.max(...paragraphWordCounts) : 0

  const sentences = fullBodyText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
  const totalSentenceWords = sentences.reduce((sum, s) => sum + splitWords(s).length, 0)
  const avgWordsPerSentence = sentences.length > 0 ? Math.round((totalSentenceWords / sentences.length) * 10) / 10 : 0

  const links = detectLinks(fullBodyText)
  const seoTitleLength = effectiveTitle.length
  const metaDescLength = effectiveDescription.length

  const keywordCount = focusKeyword ? countOccurrences(fullBodyText || combinedWordText, focusKeyword) : 0
  const keywordWordsLen = Math.max(1, splitWords(focusKeyword).length)
  const keywordDensityPct =
    focusKeyword && wordCount > 0
      ? Math.round(((keywordCount * keywordWordsLen) / wordCount) * 1000) / 10
      : 0

  const relatedHits = relatedKeywords.filter((kw) => countOccurrences(`${effectiveTitle} ${effectiveDescription} ${fullBodyText}`, kw) > 0).length

  const checks: InsightSeoCheckItem[] = []

  // 1. Focus keyword
  if (!focusKeyword) {
    checks.push({
      id: 'focus-keyword-set',
      group: 'seo',
      status: 'poor',
      title: 'Kata Kunci Utama belum diisi',
      detail: 'Tentukan 1 topik atau frasa yang paling sering dicari calon klien di Google.',
    })
  } else {
    checks.push({
      id: 'focus-keyword-set',
      group: 'seo',
      status: 'good',
      title: `Kata Kunci Utama aktif: "${seo.focusKeyword}"`,
      detail: 'Kata kunci utama sudah ditentukan sebagai acuan optimasi halaman.',
    })
  }

  // 2. Focus keyword in SEO Title
  if (focusKeyword) {
    const inTitle = normalizePhrase(effectiveTitle).includes(focusKeyword)
    checks.push({
      id: 'kw-title',
      group: 'seo',
      status: inTitle ? 'good' : 'poor',
      title: inTitle ? 'Kata kunci muncul di Judul Google' : 'Kata kunci belum ada di Judul Google',
      detail: inTitle
        ? 'Judul SEO sudah memuat kata kunci utama sehingga mudah dikenali pencari.'
        : `Masukkan frasa "${seo.focusKeyword}" ke dalam Judul SEO agar Google langsung menangkap topik artikel.`,
    })
  }

  // 3. Focus keyword in Meta Description
  if (focusKeyword) {
    const inDesc = normalizePhrase(effectiveDescription).includes(focusKeyword)
    checks.push({
      id: 'kw-desc',
      group: 'seo',
      status: inDesc ? 'good' : 'improve',
      title: inDesc ? 'Kata kunci muncul di Ringkasan Google' : 'Kata kunci belum ada di Ringkasan Google',
      detail: inDesc
        ? 'Ringkasan Google (Meta Description) sudah memuat kata kunci utama.'
        : `Sisipkan "${seo.focusKeyword}" secara natural di dalam Ringkasan Google (Meta Description).`,
    })
  }

  // 4. Focus keyword in Slug + slug length
  const slugLower = (input.slug || '').toLowerCase()
  const slugTokens = focusKeyword.split(/\s+/).filter((t) => t.length >= 2)
  const kwInSlug =
    Boolean(focusKeyword) &&
    (slugLower.includes(focusKeyword.replace(/\s+/g, '-')) ||
      (slugTokens.length > 0 && slugTokens.every((t) => slugLower.includes(t))))
  if (!input.slug.trim()) {
    checks.push({
      id: 'kw-slug',
      group: 'seo',
      status: 'poor',
      title: 'URL / Slug artikel belum diisi',
      detail: 'Klik tombol Auto atau isi URL singkat dengan huruf kecil dan tanda hubung.',
    })
  } else if (focusKeyword && !kwInSlug) {
    checks.push({
      id: 'kw-slug',
      group: 'seo',
      status: 'improve',
      title: 'URL artikel belum memuat kata kunci utama',
      detail: `Sebaiknya sertakan kata kunci "${seo.focusKeyword}" pada Slug URL agar lebih rapi & ramah SEO.`,
    })
  } else {
    checks.push({
      id: 'kw-slug',
      group: 'seo',
      status: slugLower.length <= 65 ? 'good' : 'improve',
      title: slugLower.length <= 65 ? 'URL artikel ringkas dan relevan' : 'URL artikel terlalu panjang',
      detail:
        slugLower.length <= 65
          ? 'Alamat tautan artikel singkat, mudah dibaca, dan sesuai topik.'
          : 'Persingkat Slug URL di bawah 65 karakter agar tidak terpotong saat dibagikan.',
    })
  }

  // 5. Focus keyword in intro paragraph
  if (focusKeyword) {
    const inIntro = Boolean(introBlock && normalizePhrase(introBlock.text).includes(focusKeyword))
    checks.push({
      id: 'kw-intro',
      group: 'seo',
      status: inIntro ? 'good' : 'improve',
      title: inIntro ? 'Kata kunci muncul di paragraf pembuka' : 'Kata kunci belum muncul di paragraf awal',
      detail: inIntro
        ? 'Pembaca dan Google langsung melihat topik utama sejak kalimat pertama.'
        : 'Sebutkan kata kunci utama pada blok pembuka (Lead / paragraf pertama).',
    })
  }

  // 6. Focus keyword in subheading
  if (focusKeyword) {
    const inHeading = headingBlocks.some((b) => normalizePhrase(b.text).includes(focusKeyword))
    checks.push({
      id: 'kw-heading',
      group: 'seo',
      status: inHeading ? 'good' : 'improve',
      title: inHeading ? 'Kata kunci hadir di Subjudul (H2/H3)' : 'Tambahkan kata kunci di salah satu Subjudul',
      detail: inHeading
        ? 'Struktur subjudul membantu mempertegas topik artikel di mata mesin pencari.'
        : 'Sisipkan kata kunci utama atau variasinya pada minimal 1 blok Heading (H2/H3).',
    })
  }

  // 7. Keyword density
  if (focusKeyword) {
    if (keywordCount === 0) {
      checks.push({
        id: 'kw-density',
        group: 'seo',
        status: 'poor',
        title: 'Kata kunci belum ditemukan di isi artikel',
        detail: `Tuliskan "${seo.focusKeyword}" secara natural di beberapa bagian isi artikel.`,
      })
    } else if (keywordDensityPct > 3.0) {
      checks.push({
        id: 'kw-density',
        group: 'seo',
        status: 'improve',
        title: `Kata kunci terlalu sering diulang (${keywordDensityPct}%)`,
        detail: 'Kurangi pengulangan kata kunci yang berlebihan (di atas 3%) agar tulisan tetap enak dibaca dan tidak dianggap spam oleh Google.',
      })
    } else if (keywordDensityPct < 0.5 && wordCount >= 150) {
      checks.push({
        id: 'kw-density',
        group: 'seo',
        status: 'improve',
        title: `Frekuensi kata kunci masih tipis (${keywordDensityPct}%)`,
        detail: 'Idealnya kata kunci muncul sekitar 0.5%–2.5% dari total panjang artikel.',
      })
    } else {
      checks.push({
        id: 'kw-density',
        group: 'seo',
        status: 'good',
        title: `Kepadatan kata kunci ideal (${keywordDensityPct}% · ${keywordCount}x)`,
        detail: 'Penggunaan kata kunci terasa natural dan tidak berlebihan.',
      })
    }
  }

  // 8. Related keywords
  if (relatedKeywords.length > 0) {
    checks.push({
      id: 'kw-related',
      group: 'seo',
      status: relatedHits === relatedKeywords.length ? 'good' : relatedHits > 0 ? 'improve' : 'poor',
      title: `Kata kunci terkait terpakai (${relatedHits}/${relatedKeywords.length})`,
      detail:
        relatedHits === relatedKeywords.length
          ? 'Seluruh kata kunci turunan sudah masuk dalam artikel.'
          : 'Gunakan kata kunci terkait yang belum masuk agar cakupan topik artikel lebih luas.',
    })
  }

  // 9. SEO Title length (ideal 50-60)
  if (seoTitleLength === 0) {
    checks.push({
      id: 'title-length',
      group: 'seo',
      status: 'poor',
      title: 'Judul Google masih kosong',
      detail: 'Isi Judul Artikel atau Judul SEO (ideal 50–60 karakter).',
    })
  } else if (seoTitleLength >= 50 && seoTitleLength <= 60) {
    checks.push({
      id: 'title-length',
      group: 'seo',
      status: 'good',
      title: `Panjang Judul Google pas (${seoTitleLength} karakter)`,
      detail: 'Masuk rentang ideal 50–60 karakter dan tampil utuh di hasil pencarian Google.',
    })
  } else if (seoTitleLength >= 35 && seoTitleLength <= 68) {
    checks.push({
      id: 'title-length',
      group: 'seo',
      status: 'improve',
      title: `Panjang Judul Google ${seoTitleLength} karakter (target 50–60)`,
      detail:
        seoTitleLength < 50
          ? 'Judul masih agak pendek; Anda bisa menambah detail agar mendekati 50–60 karakter.'
          : 'Judul sedikit melewati 60 karakter dan berisiko terpotong di layar HP.',
    })
  } else {
    checks.push({
      id: 'title-length',
      group: 'seo',
      status: 'poor',
      title: `Panjang Judul Google kurang ideal (${seoTitleLength} karakter)`,
      detail: 'Sesuaikan panjang Judul SEO di kisaran 50–60 karakter agar tidak terlalu singkat atau terpotong.',
    })
  }

  // 10. Meta Description length (ideal 155-160, good 120-160)
  if (metaDescLength === 0) {
    checks.push({
      id: 'desc-length',
      group: 'seo',
      status: 'poor',
      title: 'Ringkasan Google (Meta Description) belum diisi',
      detail: 'Tulis ringkasan menarik 155–160 karakter agar pembaca tertarik mengklik.',
    })
  } else if (metaDescLength >= 150 && metaDescLength <= 160) {
    checks.push({
      id: 'desc-length',
      group: 'seo',
      status: 'good',
      title: `Panjang Ringkasan Google ideal (${metaDescLength} karakter)`,
      detail: 'Mendekati target ideal 155–160 karakter dan nyaman dibaca di hasil Google.',
    })
  } else if (metaDescLength >= 100 && metaDescLength <= 170) {
    checks.push({
      id: 'desc-length',
      group: 'seo',
      status: 'improve',
      title: `Panjang Ringkasan Google ${metaDescLength} karakter (target 155–160)`,
      detail:
        metaDescLength < 150
          ? 'Masih cukup singkat; tambah 1–2 kalimat nilai manfaat agar mendekati 155–160 karakter.'
          : 'Sedikit melebihi 160 karakter; potong beberapa kata agar ujung kalimat tidak terpotong.',
    })
  } else {
    checks.push({
      id: 'desc-length',
      group: 'seo',
      status: 'poor',
      title: `Panjang Ringkasan Google belum ideal (${metaDescLength} karakter)`,
      detail: 'Usahakan panjang Meta Description berada di rentang 155–160 karakter.',
    })
  }

  // 11. Cover Image Alt Text
  if (input.coverImageUrl) {
    const hasAlt = Boolean(seo.coverImageAlt?.trim())
    checks.push({
      id: 'cover-alt',
      group: 'seo',
      status: hasAlt ? 'good' : 'poor',
      title: hasAlt ? 'Teks Alt Gambar Cover sudah diisi' : 'Teks Alt Gambar Cover masih kosong',
      detail: hasAlt
        ? 'Google dapat memahami konteks gambar cover Anda dan membantu aksesibilitas.'
        : 'Isi Teks Alt Gambar untuk menjelaskan isi gambar cover ke Google.',
    })
  } else {
    checks.push({
      id: 'cover-alt',
      group: 'seo',
      status: seo.coverImageAlt?.trim() ? 'improve' : 'improve',
      title: 'Belum ada gambar cover artikel',
      detail: 'Unggah gambar cover dan lengkapi Teks Alt agar tampilan artikel lebih menarik saat dibagikan.',
    })
  }

  // 12. Internal & External links
  if (links.internal > 0 && links.external > 0) {
    checks.push({
      id: 'links',
      group: 'seo',
      status: 'good',
      title: `Tautan lengkap (${links.internal} internal · ${links.external} eksternal)`,
      detail: 'Artikel terhubung baik ke halaman layanan internal maupun referensi luar.',
    })
  } else if (links.internal > 0 || links.external > 0) {
    checks.push({
      id: 'links',
      group: 'seo',
      status: 'improve',
      title: `Baru ada ${links.internal} tautan internal & ${links.external} eksternal`,
      detail: 'Tambahkan tautan ke halaman internal (mis. /services atau /contact) dan minimal 1 sumber referensi eksternal tepercaya.',
    })
  } else {
    checks.push({
      id: 'links',
      group: 'seo',
      status: 'improve',
      title: 'Belum ada tautan di isi artikel',
      detail: 'Sertakan tautan ke halaman layanan seperti /services atau /contact (contoh format: [Layanan Web](/services)) agar pembaca mudah lanjut konsultasi.',
    })
  }

  // 13. Readability: Word Count
  if (wordCount >= 300) {
    checks.push({
      id: 'word-count',
      group: 'readability',
      status: 'good',
      title: `Panjang artikel memadai (${wordCount} kata · ~${estimatedReadMinutes} menit baca)`,
      detail: 'Artikel cukup mendalam (minimal 300 kata) untuk dinilai berbobot oleh Google.',
    })
  } else if (wordCount >= 150) {
    checks.push({
      id: 'word-count',
      group: 'readability',
      status: 'improve',
      title: `Artikel masih agak pendek (${wordCount} kata)`,
      detail: 'Tambahkan penjelasan praktis agar minimal mencapai 300 kata.',
    })
  } else {
    checks.push({
      id: 'word-count',
      group: 'readability',
      status: 'poor',
      title: `Artikel terlalu singkat (${wordCount} kata)`,
      detail: 'Artikel di bawah 150 kata kurang kuat di pencarian Google. Targetkan minimal 300 kata.',
    })
  }

  // 14. Readability: Subheadings
  if (headingBlocks.length >= 2) {
    checks.push({
      id: 'headings',
      group: 'readability',
      status: 'good',
      title: `Struktur subjudul rapi (${headingBlocks.length} Heading H2/H3)`,
      detail: 'Pembaca mudah memindai poin penting di halaman artikel.',
    })
  } else if (headingBlocks.length === 1) {
    checks.push({
      id: 'headings',
      group: 'readability',
      status: 'improve',
      title: 'Baru ada 1 Subjudul (H2/H3)',
      detail: 'Tambahkan minimal 2 subjudul agar pembaca tidak lelah melihat teks panjang.',
    })
  } else {
    checks.push({
      id: 'headings',
      group: 'readability',
      status: 'poor',
      title: 'Belum ada Subjudul (Heading H2/H3)',
      detail: 'Pecah bagian pembahasan memakai blok Heading agar mudah dibaca di layar HP.',
    })
  }

  // 15. Readability: Paragraph & sentence length
  if (longestParagraphWords <= 100 && (avgWordsPerSentence === 0 || avgWordsPerSentence <= 22)) {
    checks.push({
      id: 'paragraph-length',
      group: 'readability',
      status: 'good',
      title: 'Kalimat & paragraf nyaman dibaca',
      detail: 'Panjang kalimat ringkas dan tiap paragraf tidak menumpuk terlalu padat.',
    })
  } else {
    checks.push({
      id: 'paragraph-length',
      group: 'readability',
      status: 'improve',
      title: 'Ada paragraf atau kalimat yang terlalu panjang',
      detail: `Paragraf terpanjang ${longestParagraphWords} kata, rata-rata ${avgWordsPerSentence} kata/kalimat. Pecah menjadi 2–3 kalimat per paragraf agar nyaman dibaca di HP.`,
    })
  }

  const totalScoreRaw = checks.reduce((sum, item) => {
    if (item.status === 'good') return sum + 1
    if (item.status === 'improve') return sum + 0.5
    return sum
  }, 0)

  const score = checks.length > 0 ? Math.round((totalScoreRaw / checks.length) * 100) : 0
  const ratingLabel = score >= 75 ? 'Bagus' : score >= 50 ? 'Perlu Diperbaiki' : 'Kurang'

  return {
    score,
    ratingLabel,
    effectiveTitle,
    effectiveDescription,
    metrics: {
      wordCount,
      estimatedReadMinutes,
      headingCount: headingBlocks.length,
      internalLinkCount: links.internal,
      externalLinkCount: links.external,
      seoTitleLength,
      metaDescLength,
      keywordCount,
      keywordDensityPct,
      relatedHits,
      longestParagraphWords,
      avgWordsPerSentence,
    },
    checks,
  }
}
