-- 017_services_custom_coding_and_contact_cleanup.sql
-- 1. Remove 'Both Services' from Contact serviceOptions (only 2 services offered).
-- 2. Replace WordPress / Training copy with Custom Coded (Landing Pages to ERP) + User Manual
--    and align Performance Marketing copy purely to Paid Ads Management.

UPDATE public.page_contents
SET data = jsonb_set(
  data,
  '{serviceOptions}',
  '["Web Development", "Performance Marketing"]'::jsonb,
  true
)
WHERE slug = 'contact'
  AND (
    data -> 'serviceOptions' @> '["Both Services"]'::jsonb
    OR data -> 'serviceOptions' IS NULL
  );

UPDATE public.page_contents
SET data = data
  || jsonb_build_object(
    'hero', jsonb_build_object(
      'eyebrow', 'OUR SERVICES',
      'title', 'Strategy, Websites & Paid Acquisition',
      'text', 'Custom-coded websites from landing pages to ERP systems and paid advertising tailored to your business goals and budget.'
    ),
    'offerings', '[
      {
        "number": "01",
        "eyebrow": "WEB DEVELOPMENT",
        "title": "Build the digital foundation your business deserves.",
        "description": "We engineer custom-coded websites and web applications—from high-converting landing pages to full business systems like ERP—built for speed, clarity, and ownership.",
        "linkLabel": "Explore Web Development",
        "to": "/services#web-development",
        "features": [
          "Digital strategy & planning",
          "UX and UI design",
          "Custom coded (Landing Pages to ERP systems)",
          "Admin Dashboard Integration",
          "Hosting setup & production publish",
          "Ongoing optimization"
        ]
      },
      {
        "number": "02",
        "eyebrow": "PERFORMANCE MARKETING",
        "title": "Turn ad spend into qualified leads and sales.",
        "description": "We manage data-driven paid advertising across Meta Ads, Google Ads, and TikTok Ads to increase sales, lower CPL, and grow brand reach.",
        "linkLabel": "Explore Performance Marketing",
        "to": "/services#performance-marketing",
        "features": [
          "Market & audience targeting research",
          "Meta Pixel, CAPI & Google Analytics setup",
          "Meta Ads, Google Search & TikTok Ads setup",
          "Ad funnel & retargeting optimization",
          "CPL, CTR & budget pacing optimization",
          "Transparent real-time ad reporting"
        ]
      }
    ]'::jsonb,
    'connectedGrowth', '{
      "eyebrow": "PAID ACQUISITION SYSTEM",
      "title": "Targeting, ad setup, and optimization working together.",
      "text": "Advertising reaches high-intent buyers. Clear offers turn attention into inquiries. Continuous bid optimization lowers cost per lead over time.",
      "nodes": [
        { "title": "AUDIENCE & TRACKING", "subtitle": "Market research & pixel/GA4 setup" },
        { "title": "AD EXECUTION", "subtitle": "Structured Meta & Google campaigns" },
        { "title": "OPTIMIZATION", "subtitle": "Lower CPL & measurable leads" }
      ]
    }'::jsonb,
    'planShowPriceByCategory', COALESCE(data -> 'planShowPriceByCategory', '{"web": true, "marketing": true}'::jsonb),
    'planHighlightsByCategory', jsonb_set(
      COALESCE(data -> 'planHighlightsByCategory', '{}'::jsonb),
      '{web}',
      '[
        { "title": "Modern Design", "subtitle": "Professional & responsive layout", "icon": "design" },
        { "title": "Custom Coded", "subtitle": "Clean, scalable code from LP to ERP", "icon": "shield" },
        { "title": "Optimal Performance", "subtitle": "Fast loading & SEO friendly", "icon": "speed" },
        { "title": "Support", "subtitle": "Ongoing technical support", "icon": "support" }
      ]'::jsonb,
      true
    ),
    'planDisclaimerByCategory', jsonb_set(
      COALESCE(data -> 'planDisclaimerByCategory', '{}'::jsonb),
      '{web}',
      '"Prices already include all services listed above. Custom-coded from landing pages to web apps and ERP."'::jsonb,
      true
    ),
    'plansByCategory', jsonb_build_object(
      'web', '[
        {
          "name": "STELLAR",
          "cadence": "3 PAGES",
          "summary": "Ideal for starter businesses",
          "price": "Rp 1.750.000",
          "techBadge": "Custom Coded",
          "featuresHeading": "INCLUDED",
          "features": [
            "3 Pages (Home, About, Contact)",
            "Professional & Responsive Design",
            "Domain .com / .id (1 Year)",
            "Hosting (1 Year)",
            "SSL Certificate (HTTPS)",
            "Basic SEO (On-Page)",
            "WhatsApp Integration",
            "Contact Form",
            "Google Analytics Setup",
            "Website Management User Manual",
            "30-Day Support Warranty"
          ],
          "to": "/contact?service=Web+Development"
        },
        {
          "name": "PLUS",
          "highlightBadge": "PAKET 3",
          "cadence": "5 PAGES",
          "summary": "Ideal for growing businesses",
          "price": "Rp 2.750.000",
          "techBadge": "Custom Coded",
          "featuresHeading": "INCLUDED",
          "features": [
            "5 Pages (Home, About, Service, Blog, Contact)",
            "Professional & Responsive Design",
            "Domain .com / .id (1 Year)",
            "Hosting (1 Year)",
            "SSL Certificate (HTTPS)",
            "Basic SEO (On-Page)",
            "WhatsApp Integration",
            "Contact Form",
            "Google Analytics Setup",
            "Website Management User Manual",
            "30-Day Support Warranty"
          ],
          "to": "/contact?service=Web+Development",
          "featured": true
        },
        {
          "name": "BISNIS",
          "cadence": "7 PAGES",
          "summary": "Ideal for professional businesses",
          "price": "Rp 3.750.000",
          "techBadge": "Custom Coded",
          "featuresHeading": "INCLUDED",
          "features": [
            "7 Pages (Home, About, Service, Portfolio, Blog, Testimonials, Contact)",
            "Professional & Responsive Design",
            "Domain .com / .id (1 Year)",
            "Hosting (1 Year)",
            "SSL Certificate (HTTPS)",
            "Basic SEO (On-Page)",
            "WhatsApp Integration",
            "Contact Form",
            "Google Analytics Setup",
            "Website Management User Manual",
            "30-Day Support Warranty"
          ],
          "to": "/contact?service=Web+Development"
        }
      ]'::jsonb,
      'marketing', '[
        {
          "name": "Starter",
          "cadence": "For Growing Brands · Customizable",
          "summary": "Built for businesses starting paid ads with verified tracking, structured audience targeting, and controlled initial ad spend.",
          "features": [
            "Market, competitor & tracking audit (Meta Pixel/GA4)",
            "Structured Meta Ads or Google Search setup",
            "Audience targeting & campaign structure setup",
            "Clear monthly Leads, CPL & CTR report"
          ],
          "to": "/contact?service=Performance+Marketing"
        },
        {
          "name": "Growth",
          "cadence": "Most Popular · Scale Leads & Sales",
          "summary": "Designed to scale high-quality leads and sales while cutting wasted ad spend through continuous bid and targeting optimization.",
          "features": [
            "Ad funnel & retargeting optimization",
            "Split testing across audiences & ad placements",
            "Campaign alignment with landing offer goals",
            "30–180 day KPI tracking & CPL reduction"
          ],
          "to": "/contact?service=Performance+Marketing",
          "featured": true
        },
        {
          "name": "Scale",
          "cadence": "Multi-Channel Paid Growth",
          "summary": "Full paid media management uniting Meta Ads, Google Ads, TikTok Ads, and continuous bid optimization—customizable to budget.",
          "features": [
            "Multi-channel paid ads management & optimization",
            "Dedicated Paid Ads Strategist & Performance Analyst",
            "Server-side tracking & real-time analytics monitoring",
            "Executive growth reviews & budget scaling"
          ],
          "to": "/contact?service=Performance+Marketing"
        }
      ]'::jsonb
    )
  )
WHERE slug = 'services';
