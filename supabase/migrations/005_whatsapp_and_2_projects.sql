-- 005_whatsapp_and_2_projects.sql
-- 1. Add WhatsApp columns to site_settings & populate default values
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS whatsapp_number TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS whatsapp_message TEXT NOT NULL DEFAULT '';

UPDATE public.site_settings
SET
  whatsapp_number = CASE
    WHEN COALESCE(TRIM(whatsapp_number), '') = '' THEN '6281200000000'
    ELSE whatsapp_number
  END,
  whatsapp_message = CASE
    WHEN COALESCE(TRIM(whatsapp_message), '') = '' THEN 'Hello Dexs Digital, I would like to discuss a project.'
    ELSE whatsapp_message
  END,
  updated_at = NOW()
WHERE id = 1;

-- 2. Reset & seed exact 2 showcase projects (1 Web Development + 1 Performance Marketing)
DELETE FROM public.case_study_sections
WHERE project_id IN (SELECT id FROM public.projects);

DELETE FROM public.projects;

INSERT INTO public.projects (
  slug,
  name,
  scope_label,
  overview_title,
  overview_image_url,
  client_name,
  industry,
  category,
  services,
  timeline,
  overview,
  tone,
  cover_image_url,
  live_url,
  repo_url,
  stack_keys,
  gallery_images,
  metrics,
  is_fictional,
  is_featured_home,
  status,
  sort_order
)
VALUES
  (
    'karyaflow-workspace',
    'KaryaFlow Workspace',
    'Full-Stack Web App',
    'Built so teams and clients collaborate without scattered spreadsheets.',
    NULL,
    'KaryaFlow Software (Concept)',
    'B2B SaaS',
    'Web Development',
    'Full-Stack Web App, Design System, Database Architecture',
    '8 Weeks · Concept Showcase',
    'KaryaFlow replaces fragmented files spread across chats and emails so teams track project progress, approvals, and billing in one clear workspace.',
    'visual-blue',
    NULL,
    NULL,
    NULL,
    '["react", "typescript", "tailwindcss", "vite", "supabase", "postgresql"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Client onboarding time", "value": "3x Faster", "detail": "Guided workspace creation to live client board"},
      {"label": "Mobile speed score target", "value": "99/100", "detail": "Fast loading experience across phones and laptops"},
      {"label": "Content updates by internal team", "value": "100% Self-Serve", "detail": "Manage pages and deliverables without coding"}
    ]'::jsonb,
    true,
    true,
    'published',
    1
  ),
  (
    'aurelia-botanicals-scale',
    'Aurelia Botanicals',
    'Paid Ads & Funnel',
    'Aligning paid social creative directly with pages designed to convert.',
    NULL,
    'Aurelia Botanicals (Concept)',
    'D2C Skincare & Beauty',
    'Performance Marketing',
    'Meta Ads, TikTok Ads, Funnel CRO, Server-Side Tracking',
    '12 Weeks · Concept Showcase',
    'Matching each Meta and TikTok ad angle to a dedicated product landing page helps skincare buyers move naturally from discovery to checkout.',
    'visual-navy',
    NULL,
    NULL,
    NULL,
    '["meta-ads", "tiktok-ads", "ga4", "gtm", "looker-studio", "hotjar"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Blended campaign return target", "value": "4.1x ROAS", "detail": "Consistent return across cold and retargeting ads"},
      {"label": "Cost per purchase improvement", "value": "-32% CPA", "detail": "Lower acquisition costs via faster offer pages"},
      {"label": "Creative & landing page alignment", "value": "2.4x CTR", "detail": "Consistent messaging from social ad to checkout"}
    ]'::jsonb,
    true,
    true,
    'published',
    2
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  scope_label = EXCLUDED.scope_label,
  overview_title = EXCLUDED.overview_title,
  overview_image_url = EXCLUDED.overview_image_url,
  client_name = EXCLUDED.client_name,
  industry = EXCLUDED.industry,
  category = EXCLUDED.category,
  services = EXCLUDED.services,
  timeline = EXCLUDED.timeline,
  overview = EXCLUDED.overview,
  tone = EXCLUDED.tone,
  cover_image_url = EXCLUDED.cover_image_url,
  live_url = EXCLUDED.live_url,
  repo_url = EXCLUDED.repo_url,
  stack_keys = EXCLUDED.stack_keys,
  gallery_images = EXCLUDED.gallery_images,
  metrics = EXCLUDED.metrics,
  is_fictional = EXCLUDED.is_fictional,
  is_featured_home = EXCLUDED.is_featured_home,
  status = EXCLUDED.status,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();

-- 3. Seed 4 Process Stages per project (exact 8 rows)
WITH stage_seed(slug, section_key, section_label, heading, short_summary, text, deliverables, images, is_notice, sort_order) AS (
  VALUES
    ('karyaflow-workspace', 'design', '03 / DESIGN', 'UI & UX Design', 'Clean user flows & visual screens', 'Designing a clean, modern layout so visitors immediately understand your offer and feel confident reaching out on any device.', '["Wireframes", "Visual System", "Mobile Preview"]'::jsonb, '[]'::jsonb, false, 1),
    ('karyaflow-workspace', 'development', '04 / DEVELOPMENT', 'Development', 'Fast build & easy admin updates', 'Turning approved designs into a fast, responsive website that is easy for your team to update anytime without touching code.', '["Responsive Build", "Admin CMS", "Speed Optimization"]'::jsonb, '[]'::jsonb, false, 2),
    ('karyaflow-workspace', 'testing-deploy', '05 / LAUNCH', 'Testing & Deploy', 'Cross-device QA & public launch', 'Checking every button, form, and mobile view thoroughly before launching your site live to the public with active HTTPS security.', '["Cross-Device QA", "Domain & SSL", "Live Launch"]'::jsonb, '[]'::jsonb, false, 3),
    ('karyaflow-workspace', 'documentation', '06 / HANDOVER', 'Documentation & User Manual', 'Visual handbook for your team', 'Every project concludes with clear documentation and a visual User Manual so your team can publish content and manage updates independently.', '["Project Docs", "Visual User Manual", "Team Handover"]'::jsonb, '[]'::jsonb, false, 4),

    ('aurelia-botanicals-scale', 'research-strategy', '03 / STRATEGY', 'Research & Funnel Strategy', 'Audience map & buyer journey', 'Mapping your ideal skincare buyers, core product hooks, and the clearest path from first ad click to completed order.', '["Buyer Mapping", "Funnel Architecture", "Conversion Tracking"]'::jsonb, '[]'::jsonb, false, 1),
    ('aurelia-botanicals-scale', 'creatives-landing', '04 / PRODUCTION', 'Ad Creatives & Landing Pages', 'Matched visuals & offer pages', 'Producing aligned Meta and TikTok ad visuals paired with dedicated offer pages so prospects see one consistent promise.', '["Video & Static Ads", "Offer Landing Page", "Mobile Checkout"]'::jsonb, '[]'::jsonb, false, 2),
    ('aurelia-botanicals-scale', 'launch-optimization', '05 / OPTIMIZATION', 'Campaign Launch & Optimization', 'Live testing & budget protection', 'Launching tracked campaigns and rotating creative angles routinely so ad spend concentrates on the best-performing combinations.', '["Routine Pacing", "Audience Testing", "Budget Protection"]'::jsonb, '[]'::jsonb, false, 3),
    ('aurelia-botanicals-scale', 'reports-playbook', '06 / REPORTING', 'Monthly Reports & Playbook', 'Clear reporting & next-step plan', 'You receive easy-to-read visual performance reports—never confusing spreadsheets—alongside an actionable playbook for next month.', '["Visual Report", "Clear Insights", "Next-Month Playbook"]'::jsonb, '[]'::jsonb, false, 4)
)
INSERT INTO public.case_study_sections (
  project_id,
  section_key,
  section_label,
  heading,
  short_summary,
  text,
  deliverables,
  images,
  is_notice,
  sort_order
)
SELECT
  p.id,
  s.section_key,
  s.section_label,
  s.heading,
  s.short_summary,
  s.text,
  s.deliverables,
  s.images,
  s.is_notice,
  s.sort_order
FROM stage_seed s
JOIN public.projects p ON p.slug = s.slug
ON CONFLICT (project_id, section_key) DO UPDATE SET
  section_label = EXCLUDED.section_label,
  heading = EXCLUDED.heading,
  short_summary = EXCLUDED.short_summary,
  text = EXCLUDED.text,
  deliverables = EXCLUDED.deliverables,
  images = EXCLUDED.images,
  is_notice = EXCLUDED.is_notice,
  sort_order = EXCLUDED.sort_order;
