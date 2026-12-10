-- 015_add_cfo_and_web_packages.sql
-- Add Wahyu Handoko (Chief Finance Officer Dexs) at position #2 of About teamMembers
-- and update Web Development service plans to STELLAR / PLUS / BISNIS packages.

DO $$
DECLARE
  about_row JSONB;
  members JSONB;
  cfo_entry JSONB := '{"name": "WAHYU HANDOKO", "role": "Chief Finance Officer Dexs", "imageUrl": "/media/team/wahyu-handoko.webp"}'::jsonb;
  has_cfo BOOLEAN := false;
  elem JSONB;
  new_members JSONB := '[]'::jsonb;
  inserted BOOLEAN := false;
BEGIN
  SELECT data INTO about_row FROM public.page_contents WHERE slug = 'about';
  IF about_row IS NOT NULL THEN
    members := COALESCE(about_row -> 'teamMembers', '[]'::jsonb);
    FOR elem IN SELECT jsonb_array_elements(members) LOOP
      IF upper(COALESCE(elem ->> 'name', '')) = 'WAHYU HANDOKO'
         OR COALESCE(elem ->> 'imageUrl', '') = '/media/team/wahyu-handoko.webp' THEN
        has_cfo := true;
      END IF;
    END LOOP;

    IF NOT has_cfo THEN
      FOR elem IN SELECT jsonb_array_elements(members) LOOP
        new_members := new_members || jsonb_build_array(elem);
        IF NOT inserted AND upper(COALESCE(elem ->> 'name', '')) LIKE '%AFRIZAR%' THEN
          new_members := new_members || jsonb_build_array(cfo_entry);
          inserted := true;
        END IF;
      END LOOP;

      IF NOT inserted THEN
        new_members := jsonb_build_array(cfo_entry) || new_members;
      END IF;

      UPDATE public.page_contents
      SET data = jsonb_set(about_row, '{teamMembers}', new_members, true)
      WHERE slug = 'about';
    END IF;
  END IF;
END $$;

UPDATE public.page_contents
SET data = jsonb_set(
  jsonb_set(
    jsonb_set(
      data,
      '{plansByCategory,web}',
      '[
        {
          "name": "STELLAR",
          "cadence": "3 PAGES",
          "summary": "Ideal for starter businesses",
          "price": "Rp 1.750.000",
          "techBadge": "WordPress Based",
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
            "Website Management Training",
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
          "techBadge": "WordPress Based",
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
            "Website Management Training",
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
          "techBadge": "WordPress Based",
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
            "Website Management Training",
            "30-Day Support Warranty"
          ],
          "to": "/contact?service=Web+Development"
        }
      ]'::jsonb,
      true
    ),
    '{planHighlightsByCategory,web}',
    '[
      { "title": "Modern Design", "subtitle": "Professional & responsive layout", "icon": "design" },
      { "title": "Safe & Stable", "subtitle": "Built on a trusted platform", "icon": "shield" },
      { "title": "Optimal Performance", "subtitle": "Fast loading & SEO friendly", "icon": "speed" },
      { "title": "Support", "subtitle": "Ongoing technical support", "icon": "support" }
    ]'::jsonb,
    true
  ),
  '{planDisclaimerByCategory,web}',
  '"Prices already include all services listed above. No hidden additional fees."'::jsonb,
  true
)
WHERE slug = 'services';
