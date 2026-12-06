-- 007_insights_author_and_meta.sql
-- 1. Add author_name, author_role, and read_time columns to public.insights
ALTER TABLE public.insights
  ADD COLUMN IF NOT EXISTS author_name text NOT NULL DEFAULT 'Dexs Editorial Team',
  ADD COLUMN IF NOT EXISTS author_role text NOT NULL DEFAULT 'Strategy & Growth Team',
  ADD COLUMN IF NOT EXISTS read_time text NOT NULL DEFAULT '4 min read';

-- 2. Populate existing published insights with author & read_time metadata
UPDATE public.insights
SET
  author_name = CASE slug
    WHEN 'website-beyond-brochure' THEN 'Mahesa Pratama'
    WHEN 'landing-pages-convert' THEN 'Raka Wijaya'
    WHEN 'paid-advertising-metrics' THEN 'Nadia Kusuma'
    WHEN 'design-and-performance' THEN 'Mahesa Pratama'
    WHEN 'website-growth-mistakes' THEN 'Dexs Editorial Team'
    ELSE author_name
  END,
  author_role = CASE slug
    WHEN 'website-beyond-brochure' THEN 'Web Engineering Lead'
    WHEN 'landing-pages-convert' THEN 'UX & Conversion Strategist'
    WHEN 'paid-advertising-metrics' THEN 'Performance Marketing Lead'
    WHEN 'design-and-performance' THEN 'Web Engineering Lead'
    WHEN 'website-growth-mistakes' THEN 'Digital Growth Studio'
    ELSE author_role
  END,
  read_time = CASE slug
    WHEN 'website-beyond-brochure' THEN '5 min read'
    WHEN 'landing-pages-convert' THEN '4 min read'
    WHEN 'paid-advertising-metrics' THEN '6 min read'
    WHEN 'design-and-performance' THEN '5 min read'
    WHEN 'website-growth-mistakes' THEN '4 min read'
    ELSE read_time
  END,
  updated_at = NOW()
WHERE slug IN (
  'website-beyond-brochure',
  'landing-pages-convert',
  'paid-advertising-metrics',
  'design-and-performance',
  'website-growth-mistakes'
);
