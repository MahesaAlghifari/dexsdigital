-- 027_remove_trailing_periods.sql
-- Clean closing sentence periods from public site_settings, insights titles/excerpts,
-- and legacy two-line hero titles stored in page_contents. Idempotent.

UPDATE public.site_settings
SET
  tagline = regexp_replace(trim(tagline), '([^.])\.$', '\1'),
  footer_copyright_tagline = regexp_replace(trim(footer_copyright_tagline), '([^.])\.$', '\1'),
  response_time_text = regexp_replace(trim(response_time_text), '([^.])\.$', '\1'),
  whatsapp_message = regexp_replace(trim(whatsapp_message), '([^.])\.$', '\1'),
  work_disclaimer = regexp_replace(trim(work_disclaimer), '([^.])\.$', '\1')
WHERE id = 1;

UPDATE public.insights
SET
  title = regexp_replace(trim(title), '([^.])\.$', '\1'),
  excerpt = regexp_replace(trim(excerpt), '([^.])\.$', '\1')
WHERE trim(title) ~ '[^.]\.$'
   OR trim(excerpt) ~ '[^.]\.$';

UPDATE public.page_contents
SET data = jsonb_set(
  data,
  '{hero,title}',
  to_jsonb(
    regexp_replace(
      replace(data->'hero'->>'title', '. ', E'\n'),
      '([^.])\.$',
      '\1'
    )
  )
)
WHERE slug IN ('about', 'work')
  AND (
    (data->'hero'->>'title') LIKE '%. %'
    OR trim(data->'hero'->>'title') ~ '[^.]\.$'
  );
