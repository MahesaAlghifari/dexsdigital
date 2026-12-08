-- 010_founder_contact_and_capabilities.sql
-- Sync official contact details, Founder & CEO Dexs Digital role, and 6 core capabilities.

UPDATE public.site_settings
SET
  contact_email = 'dexsinfo@dexsdigital.com',
  whatsapp_number = '6285117625951',
  updated_at = NOW()
WHERE id = 1;

UPDATE public.page_contents
SET
  data = jsonb_set(data, '{side,email}', '"dexsinfo@dexsdigital.com"'::jsonb, true),
  updated_at = NOW()
WHERE slug = 'contact';

UPDATE public.page_contents
SET
  data = jsonb_set(
    data,
    '{capabilities}',
    '["Meta Ads", "Google Ads", "Commercial Paid", "Web Development", "SEO/GEO", "Ads Creative"]'::jsonb,
    true
  ),
  updated_at = NOW()
WHERE slug = 'about';

UPDATE public.page_contents
SET
  data = jsonb_set(
    jsonb_set(
      data,
      '{pillars}',
      '[
        {
          "id": "meta-ads",
          "tabLabel": "META ADS",
          "title": "META ADS",
          "description": "Creative-led acquisition campaigns across Instagram & Facebook built for qualified demand.",
          "to": "/services#performance-marketing",
          "ctaLabel": "LEARN MORE"
        },
        {
          "id": "google-ads",
          "tabLabel": "GOOGLE ADS",
          "title": "GOOGLE ADS",
          "description": "High-intent search and display capture structured around unit economics.",
          "to": "/services#performance-marketing",
          "ctaLabel": "LEARN MORE"
        },
        {
          "id": "commercial-paid",
          "tabLabel": "COMMERCIAL PAID",
          "title": "COMMERCIAL PAID",
          "description": "Full-funnel paid commercial campaigns engineered from offer positioning to closed revenue.",
          "to": "/services#performance-marketing",
          "ctaLabel": "LEARN MORE"
        },
        {
          "id": "web-development",
          "tabLabel": "WEB DEVELOPMENT",
          "title": "WEB DEVELOPMENT",
          "description": "Custom high-converting websites and web apps built for speed, clarity, and ownership.",
          "to": "/services#web-development",
          "ctaLabel": "LEARN MORE"
        },
        {
          "id": "seo-geo",
          "tabLabel": "SEO/GEO",
          "title": "SEO/GEO",
          "description": "Organic search and AI answer engine visibility backed by clean technical architecture.",
          "to": "/services#web-development",
          "ctaLabel": "LEARN MORE"
        },
        {
          "id": "ads-creative",
          "tabLabel": "ADS CREATIVE",
          "title": "ADS CREATIVE",
          "description": "Conversion-focused static, carousel, and short-form video hooks tested to scale winning angles.",
          "to": "/services#performance-marketing",
          "ctaLabel": "LEARN MORE"
        }
      ]'::jsonb,
      true
    ),
    '{testimonials}',
    '[
      {
        "eyebrow": "FOUNDER SAY",
        "heading": "DEXS DIGITAL",
        "quote": "“We build digital systems that unite crisp commercial positioning, fast React engineering, and conversion architecture — so businesses own a growth engine they can scale without agency bottlenecks.”",
        "author": "AFRIZAR KUMAR",
        "role": "Founder & CEO Dexs Digital"
      }
    ]'::jsonb,
    true
  ),
  updated_at = NOW()
WHERE slug = 'home';
