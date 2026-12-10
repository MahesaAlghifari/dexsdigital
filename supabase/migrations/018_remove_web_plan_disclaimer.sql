-- 018_remove_web_plan_disclaimer.sql
-- Clear default bottom disclaimer box below Web Development plan cards.

UPDATE public.page_contents
SET data = jsonb_set(
  COALESCE(data, '{}'::jsonb),
  '{planDisclaimerByCategory,web}',
  '""'::jsonb,
  true
)
WHERE slug = 'services'
  AND (
    COALESCE(data -> 'planDisclaimerByCategory' ->> 'web', '') ILIKE '%Prices already include all services%'
    OR COALESCE(data -> 'planDisclaimerByCategory' ->> 'web', '') ILIKE '%Harga sudah termasuk seluruh layanan%'
  );
