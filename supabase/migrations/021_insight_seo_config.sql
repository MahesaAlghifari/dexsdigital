-- 021_insight_seo_config.sql
-- Add `seo_config` JSONB column on `public.insights` and backfill initial SEO & FAQ metadata for seed articles.

ALTER TABLE public.insights
  ADD COLUMN IF NOT EXISTS seo_config jsonb NOT NULL DEFAULT '{}'::jsonb;

UPDATE public.insights
SET seo_config = '{
  "focusKeyword": "business website",
  "relatedKeywords": ["digital experience", "website conversion"],
  "seoTitle": "Why Your Business Website Drives Long-Term Growth",
  "metaDescription": "Discover why a strategic business website is more than a digital brochure and how clarity, UX, and analytics turn visitors into qualified client leads.",
  "coverImageAlt": "Ilustrasi strategi website bisnis modern Dexs Digital untuk membangun kepercayaan klien",
  "robots": "index, follow",
  "schemaType": "Article+FAQ",
  "faqItems": [
    {
      "question": "Why is a business website more than just a digital brochure?",
      "answer": "A well-built business website actively builds credibility, explains your offer clearly, captures leads, and connects visitor analytics directly to sales growth."
    },
    {
      "question": "When should a company redesign or upgrade its website?",
      "answer": "When traffic grows from ads or search but visitors rarely inquire, or when your current site fails to communicate your positioning clearly on mobile."
    }
  ]
}'::jsonb
WHERE slug = 'website-beyond-brochure'
  AND (seo_config IS NULL OR seo_config = '{}'::jsonb);

UPDATE public.insights
SET seo_config = '{
  "focusKeyword": "landing page",
  "relatedKeywords": ["conversion optimization", "message clarity"],
  "seoTitle": "What Makes a High-Converting Landing Page? | Dexs",
  "metaDescription": "Learn what makes a landing page convert effectively through strong message hierarchy, fast mobile loading, social proof, and frictionless inquiry CTAs.",
  "coverImageAlt": "Desain struktur landing page dengan konversi tinggi untuk kampanye digital",
  "robots": "index, follow",
  "schemaType": "Article"
}'::jsonb
WHERE slug = 'landing-pages-convert'
  AND (seo_config IS NULL OR seo_config = '{}'::jsonb);

UPDATE public.insights
SET seo_config = '{
  "focusKeyword": "paid advertising",
  "relatedKeywords": ["campaign metrics", "ROAS", "cost per lead"],
  "seoTitle": "Paid Advertising Metrics That Drive Real Business ROI",
  "metaDescription": "Understand the paid advertising metrics that actually matter beyond clicks, from cost per qualified lead to ROAS and landing page conversion alignment.",
  "coverImageAlt": "Grafik evaluasi performa iklan berbayar Meta Ads dan Google Ads",
  "robots": "index, follow",
  "schemaType": "Article"
}'::jsonb
WHERE slug = 'paid-advertising-metrics'
  AND (seo_config IS NULL OR seo_config = '{}'::jsonb);

UPDATE public.insights
SET seo_config = '{
  "focusKeyword": "design and performance",
  "relatedKeywords": ["UX clarity", "website speed"],
  "seoTitle": "Why Web Design and Performance Must Work Together",
  "metaDescription": "See how combining crisp visual hierarchy with fast technical performance removes buyer friction and elevates brand trust across desktop and mobile devices.",
  "coverImageAlt": "Kolaborasi desain UI/UX bersih dan kecepatan performa website",
  "robots": "index, follow",
  "schemaType": "Article"
}'::jsonb
WHERE slug = 'design-and-performance'
  AND (seo_config IS NULL OR seo_config = '{}'::jsonb);

UPDATE public.insights
SET seo_config = '{
  "focusKeyword": "website mistakes",
  "relatedKeywords": ["business growth", "digital credibility"],
  "seoTitle": "5 Common Website Mistakes Hurting Business Growth",
  "metaDescription": "Avoid five common website mistakes that hurt business credibility, slow down mobile visitors, and cost your company valuable inbound leads every month.",
  "coverImageAlt": "Daftar kesalahan umum website bisnis yang menghambat pertumbuhan leads",
  "robots": "index, follow",
  "schemaType": "Article"
}'::jsonb
WHERE slug = 'website-growth-mistakes'
  AND (seo_config IS NULL OR seo_config = '{}'::jsonb);
