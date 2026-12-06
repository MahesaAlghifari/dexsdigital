-- 006_leads_phone_and_response_time.sql
-- 1. Add customer phone / WhatsApp column to public.leads
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS phone TEXT;

-- 2. Update default public response time to Within 1x24 hours.
UPDATE public.site_settings
SET
  response_time_text = 'Within 1x24 hours.',
  updated_at = NOW()
WHERE id = 1;

UPDATE public.page_contents
SET
  data = jsonb_set(data, '{side,responseTime}', '"Within 1x24 hours."'::jsonb, true),
  updated_at = NOW()
WHERE slug = 'contact';
