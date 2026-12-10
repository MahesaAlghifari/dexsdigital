-- 014_update_contact_and_about_philosophy.sql
-- Sync official WhatsApp (6285117625851), 5 footer social platforms,
-- homepage About Dexs section copy, and About page Our Philosophy principles.

UPDATE public.site_settings
SET
  whatsapp_number = '6285117625851',
  social_links = '[
    { "label": "Instagram", "href": "" },
    { "label": "Threads", "href": "" },
    { "label": "LinkedIn", "href": "" },
    { "label": "TikTok", "href": "" },
    { "label": "Facebook", "href": "" }
  ]'::jsonb
WHERE id = 1
  AND (
    whatsapp_number IS NULL
    OR whatsapp_number IN ('6281200000000', '6285117625951', '')
  );

UPDATE public.page_contents
SET data = jsonb_set(
  data,
  '{testimonials}',
  '[{
    "eyebrow": "ABOUT DEXS",
    "heading": "DEXS DIGITAL",
    "quote": "Dexs Digital is a Digital Marketing, Web & Creative Agency uniting strategy, creative content, web engineering, and data-driven advertising into one integrated system focused on qualified leads and measurable growth.",
    "author": "INTEGRATED GROWTH SYSTEM",
    "role": "Strategy · Creative · Web · Paid Ads"
  }]'::jsonb,
  true
)
WHERE slug = 'home';

UPDATE public.page_contents
SET data = jsonb_set(
  data,
  '{philosophy}',
  '{
    "eyebrow": "OUR PHILOSOPHY",
    "title": "Professional, High Integrity, and Best-in-Class Service.",
    "items": [
      {
        "number": "01",
        "title": "Professional Execution",
        "description": "Specialist teams executing strategy, web engineering, creative content, and performance ads to rigorous studio standards."
      },
      {
        "number": "02",
        "title": "Integrity & Transparency",
        "description": "Honest metrics, open real-time reporting, and disciplined budget accountability built on mutual trust."
      },
      {
        "number": "03",
        "title": "Best-in-Class Service",
        "description": "Responsive communication, tailored digital solutions, and dedicated long-term partner support."
      }
    ]
  }'::jsonb,
  true
)
WHERE slug = 'about';
