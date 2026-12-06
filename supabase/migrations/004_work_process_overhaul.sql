-- Dexs Digital - Work Process Stages & Overview Columns Overhaul
-- Tahap 1 Production Rollout

-- 1. New columns on public.projects
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS scope_label text;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS overview_title text;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS overview_image_url text;

-- 2. New columns on public.case_study_sections
ALTER TABLE public.case_study_sections ADD COLUMN IF NOT EXISTS short_summary text;
ALTER TABLE public.case_study_sections ADD COLUMN IF NOT EXISTS deliverables jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.case_study_sections ADD COLUMN IF NOT EXISTS images jsonb NOT NULL DEFAULT '[]'::jsonb;

-- 3. Update 4 active concept projects with client-friendly copy, scope_label, overview_title, and outcome metrics
UPDATE public.projects
SET
  scope_label = CASE slug
    WHEN 'karyaflow-workspace' THEN 'Full-Stack Web App'
    WHEN 'aurelia-botanicals-scale' THEN 'Paid Ads & Funnel'
    WHEN 'veloce-commerce-engine' THEN 'E-Commerce Web App'
    WHEN 'bumimedika-demand-engine' THEN 'Search Ads & Funnel'
  END,
  overview_title = CASE slug
    WHEN 'karyaflow-workspace' THEN 'Built so teams and clients collaborate without scattered spreadsheets.'
    WHEN 'aurelia-botanicals-scale' THEN 'Aligning paid social creative directly with pages designed to convert.'
    WHEN 'veloce-commerce-engine' THEN 'A fast online store built to remove friction on mobile checkout.'
    WHEN 'bumimedika-demand-engine' THEN 'Connecting local search intent directly to verified clinic bookings.'
  END,
  overview = CASE slug
    WHEN 'karyaflow-workspace' THEN 'KaryaFlow replaces fragmented files spread across chats and emails so teams track project progress, approvals, and billing in one clear workspace.'
    WHEN 'aurelia-botanicals-scale' THEN 'Matching each Meta and TikTok ad angle to a dedicated product landing page helps skincare buyers move naturally from discovery to checkout.'
    WHEN 'veloce-commerce-engine' THEN 'Veloce gives mobile shoppers instant product filtering and a streamlined two-step checkout that avoids slow template delays.'
    WHEN 'bumimedika-demand-engine' THEN 'Focused Google Search campaigns and patient-friendly booking pages connect urgent healthcare searches straight to clinic front desks.'
  END,
  metrics = CASE slug
    WHEN 'karyaflow-workspace' THEN '[
      {"label": "Client onboarding time", "value": "3x Faster", "detail": "Guided workspace creation to live client board"},
      {"label": "Mobile speed score target", "value": "99/100", "detail": "Fast loading experience across phones and laptops"},
      {"label": "Content updates by internal team", "value": "100% Self-Serve", "detail": "Manage pages and deliverables without coding"}
    ]'::jsonb
    WHEN 'aurelia-botanicals-scale' THEN '[
      {"label": "Blended campaign return target", "value": "4.1x ROAS", "detail": "Consistent return across cold and retargeting ads"},
      {"label": "Cost per purchase improvement", "value": "-32% CPA", "detail": "Lower acquisition costs via faster offer pages"},
      {"label": "Creative & landing page alignment", "value": "2.4x CTR", "detail": "Consistent messaging from social ad to checkout"}
    ]'::jsonb
    WHEN 'veloce-commerce-engine' THEN '[
      {"label": "Mobile storefront score", "value": "97/100", "detail": "Smooth browsing even on cellular connections"},
      {"label": "Streamlined checkout steps", "value": "2 Steps", "detail": "Clear mobile form with instant order summary"},
      {"label": "Page weight reduction", "value": "-44%", "detail": "Fewer bloated scripts slowing down product photos"}
    ]'::jsonb
    WHEN 'bumimedika-demand-engine' THEN '[
      {"label": "High-intent keyword focus", "value": "100% Exact", "detail": "Qualified treatment searches instead of broad clicks"},
      {"label": "Confirmed visit tracking", "value": "Full CRM Sync", "detail": "Booked clinic visits linked directly to campaigns"},
      {"label": "Mobile appointment form", "value": "4 Fields", "detail": "Fast patient booking with WhatsApp confirmation"}
    ]'::jsonb
  END,
  cover_image_url = NULL,
  overview_image_url = NULL,
  is_fictional = true
WHERE slug IN ('karyaflow-workspace', 'aurelia-botanicals-scale', 'veloce-commerce-engine', 'bumimedika-demand-engine');

-- 4. Replace old case_study_sections for the 4 active projects with 4 Process Stages (03-06) per project (16 rows total)
DELETE FROM public.case_study_sections
WHERE project_id IN (
  SELECT id FROM public.projects
  WHERE slug IN ('karyaflow-workspace', 'aurelia-botanicals-scale', 'veloce-commerce-engine', 'bumimedika-demand-engine')
);

WITH stage_seed(slug, section_key, section_label, heading, short_summary, text, deliverables, images, is_notice, sort_order) AS (
  VALUES
    -- KaryaFlow Workspace (Web Development)
    ('karyaflow-workspace', 'design', '03 / DESIGN', 'UI & UX Design', 'Clean user flows & visual screens', 'Designing a clean, modern layout so visitors immediately understand your offer and feel confident reaching out on any device.', '["Wireframes", "Visual System", "Mobile Preview"]'::jsonb, '[]'::jsonb, false, 1),
    ('karyaflow-workspace', 'development', '04 / DEVELOPMENT', 'Development', 'Fast build & easy admin updates', 'Turning approved designs into a fast, responsive website that is easy for your team to update anytime without touching code.', '["Responsive Build", "Admin CMS", "Speed Optimization"]'::jsonb, '[]'::jsonb, false, 2),
    ('karyaflow-workspace', 'testing-deploy', '05 / LAUNCH', 'Testing & Deploy', 'Cross-device QA & public launch', 'Checking every button, form, and mobile view thoroughly before launching your site live to the public with active HTTPS security.', '["Cross-Device QA", "Domain & SSL", "Live Launch"]'::jsonb, '[]'::jsonb, false, 3),
    ('karyaflow-workspace', 'documentation', '06 / HANDOVER', 'Documentation & User Manual', 'Visual handbook for your team', 'Every project concludes with clear documentation and a visual User Manual so your team can publish content and manage updates independently.', '["Project Docs", "Visual User Manual", "Team Handover"]'::jsonb, '[]'::jsonb, false, 4),

    -- Veloce Storefront (Web Development)
    ('veloce-commerce-engine', 'design', '03 / DESIGN', 'UI & UX Design', 'Shopper flow & mobile layout', 'Structuring product categories and sizing guides cleanly so mobile visitors browse and pick variants without confusion.', '["Wireframes", "Visual System", "Mobile Preview"]'::jsonb, '[]'::jsonb, false, 1),
    ('veloce-commerce-engine', 'development', '04 / DEVELOPMENT', 'Development', 'Instant filters & smooth checkout', 'Building a snappy headless storefront paired with an organized admin dashboard to manage inventory, copy, and product highlights.', '["Responsive Build", "Admin CMS", "Speed Optimization"]'::jsonb, '[]'::jsonb, false, 2),
    ('veloce-commerce-engine', 'testing-deploy', '05 / LAUNCH', 'Testing & Deploy', 'Cart flow & device verification', 'Testing catalog filters, checkout steps, and mobile responsiveness across iOS and Android browsers prior to going live.', '["Cross-Device QA", "Domain & SSL", "Live Launch"]'::jsonb, '[]'::jsonb, false, 3),
    ('veloce-commerce-engine', 'documentation', '06 / HANDOVER', 'Documentation & User Manual', 'Storefront guide for your staff', 'We hand over complete project documentation and a visual User Manual so store managers can update products and banners on their own.', '["Project Docs", "Visual User Manual", "Team Handover"]'::jsonb, '[]'::jsonb, false, 4),

    -- Aurelia Botanicals (Performance Marketing)
    ('aurelia-botanicals-scale', 'research-strategy', '03 / STRATEGY', 'Research & Funnel Strategy', 'Audience map & buyer journey', 'Mapping your ideal skincare buyers, core product hooks, and the clearest path from first ad click to completed order.', '["Buyer Mapping", "Funnel Architecture", "Conversion Tracking"]'::jsonb, '[]'::jsonb, false, 1),
    ('aurelia-botanicals-scale', 'creatives-landing', '04 / PRODUCTION', 'Ad Creatives & Landing Pages', 'Matched visuals & offer pages', 'Producing aligned Meta and TikTok ad visuals paired with dedicated offer pages so prospects see one consistent promise.', '["Video & Static Ads", "Offer Landing Page", "Mobile Checkout"]'::jsonb, '[]'::jsonb, false, 2),
    ('aurelia-botanicals-scale', 'launch-optimization', '05 / OPTIMIZATION', 'Campaign Launch & Optimization', 'Live testing & budget protection', 'Launching tracked campaigns and rotating creative angles routinely so ad spend concentrates on the best-performing combinations.', '["Routine Pacing", "Audience Testing", "Budget Protection"]'::jsonb, '[]'::jsonb, false, 3),
    ('aurelia-botanicals-scale', 'reports-playbook', '06 / REPORTING', 'Monthly Reports & Playbook', 'Clear reporting & next-step plan', 'You receive easy-to-read visual performance reports—never confusing spreadsheets—alongside an actionable playbook for next month.', '["Visual Report", "Clear Insights", "Next-Month Playbook"]'::jsonb, '[]'::jsonb, false, 4),

    -- BumiMedika Clinics (Performance Marketing)
    ('bumimedika-demand-engine', 'research-strategy', '03 / STRATEGY', 'Research & Funnel Strategy', 'Local intent & patient mapping', 'Identifying exact treatment searches and designing a simple mobile booking path that earns patient trust immediately.', '["Buyer Mapping", "Funnel Architecture", "Conversion Tracking"]'::jsonb, '[]'::jsonb, false, 1),
    ('bumimedika-demand-engine', 'creatives-landing', '04 / PRODUCTION', 'Ad Creatives & Landing Pages', 'Search copy & booking pages', 'Crafting high-relevance Google Search messaging and clear clinic landing pages with doctor credentials and effortless slot requests.', '["Video & Static Ads", "Offer Landing Page", "Mobile Checkout"]'::jsonb, '[]'::jsonb, false, 2),
    ('bumimedika-demand-engine', 'launch-optimization', '05 / OPTIMIZATION', 'Campaign Launch & Optimization', 'Lead quality & bid refinement', 'Monitoring search terms and syncing confirmed clinic visits back to ad campaigns so budget prioritizes real booked appointments.', '["Routine Pacing", "Audience Testing", "Budget Protection"]'::jsonb, '[]'::jsonb, false, 3),
    ('bumimedika-demand-engine', 'reports-playbook', '06 / REPORTING', 'Monthly Reports & Playbook', 'Plain-English monthly overview', 'You receive an intuitive visual performance summary showing campaign spend, booked visits, and clear recommendations for expansion.', '["Visual Report", "Clear Insights", "Next-Month Playbook"]'::jsonb, '[]'::jsonb, false, 4)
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
JOIN public.projects p ON p.slug = s.slug;
