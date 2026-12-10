-- 028_bust_team_image_cache.sql
-- Append ?v=2 cache-buster to local /media/team/*.webp portrait URLs in page_contents ('about')
-- so browsers and CDN serve refreshed WebP portraits instead of cached versions.

UPDATE public.page_contents
SET data = jsonb_set(
  data,
  '{teamMembers}',
  COALESCE(
    (
      SELECT jsonb_agg(
        CASE
          WHEN (elem ->> 'imageUrl') ~ '^/media/team/[^?]+\.webp(\?.*)?$' THEN
            jsonb_set(
              elem,
              '{imageUrl}',
              to_jsonb(
                regexp_replace(
                  replace(
                    replace(elem ->> 'imageUrl', '/media/team/falva-putra.webp', '/media/team/falva-fidellilah.webp'),
                    '/media/team/aditya-putra.webp',
                    '/media/team/aditya-maulana.webp'
                  ),
                  '\?.*$',
                  ''
                ) || '?v=2'
              )
            )
          ELSE elem
        END
      )
      FROM jsonb_array_elements(COALESCE(data -> 'teamMembers', '[]'::jsonb)) AS elem
    ),
    '[]'::jsonb
  )
)
WHERE slug = 'about'
  AND jsonb_typeof(data -> 'teamMembers') = 'array';
