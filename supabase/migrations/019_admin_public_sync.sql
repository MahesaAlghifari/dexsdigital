-- 019_admin_public_sync.sql
-- Sync Admin Dashboard & Public Website fields:
-- 1. Add office_address, footer_copyright_tagline, header_cta_label to site_settings
-- 2. Expand page_contents slug check constraint to support 'work' and 'insights'
-- 3. Seed default 'work' and 'insights' page_contents rows and fix PLUS badge label ('PAKET 2')

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS office_address text NOT NULL DEFAULT E'Kabupaten Bogor\nJawa Barat 16710\nIndonesia',
  ADD COLUMN IF NOT EXISTS footer_copyright_tagline text NOT NULL DEFAULT 'Advertise Digital Choice.',
  ADD COLUMN IF NOT EXISTS header_cta_label text NOT NULL DEFAULT 'Let''s Talk';

ALTER TABLE public.page_contents
  DROP CONSTRAINT IF EXISTS page_contents_slug_check;

ALTER TABLE public.page_contents
  ADD CONSTRAINT page_contents_slug_check CHECK (
    slug IN (
      'home',
      'services',
      'web-development',
      'performance-marketing',
      'about',
      'contact',
      'work',
      'insights'
    )
  );

INSERT INTO public.page_contents (slug, data)
VALUES
  (
    'work',
    '{
      "hero": {
        "eyebrow": "OUR WORK",
        "title": "All our project work. Built for real results.",
        "text": "Focused websites and performance campaigns engineered for measurable results."
      },
      "ctaTitle": "Your next digital advantage starts here."
    }'::jsonb
  ),
  (
    'insights',
    '{
      "hero": {
        "eyebrow": "INSIGHTS",
        "title": "Perspectives on digital growth.",
        "text": "Clear thinking on websites, advertising, conversion, and the systems that connect them."
      },
      "ctaTitle": "Better questions lead to better growth."
    }'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

UPDATE public.page_contents
SET data = jsonb_set(
  data,
  '{plansByCategory,web,1,highlightBadge}',
  '"PAKET 2"'::jsonb,
  false
)
WHERE slug = 'services'
  AND COALESCE(data -> 'plansByCategory' -> 'web' -> 1 ->> 'name', '') = 'PLUS'
  AND COALESCE(data -> 'plansByCategory' -> 'web' -> 1 ->> 'highlightBadge', '') = 'PAKET 3';
