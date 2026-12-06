-- Dexs Digital - Replace Initial Concept Projects with 4 Web Dev & Performance Marketing Showcases
-- Fase W4

-- 1. Remove old concept projects (case_study_sections cascades on delete)
DELETE FROM public.projects
WHERE slug IN ('northline', 'arc-form', 'meridian', 'halcyon');

-- 2. Upsert 4 specialist Web Development & Performance Marketing concept projects
INSERT INTO public.projects (
  slug,
  name,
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
    'KaryaFlow Software (Concept)',
    'B2B SaaS',
    'Web Development',
    'Full-Stack Web App, Design System, Database Architecture',
    '8 Weeks · Concept Showcase',
    'A multi-tenant project workspace and client billing web application engineered for speed, clear onboarding, and self-serve retention.',
    'visual-blue',
    NULL,
    NULL,
    NULL,
    '["react", "typescript", "tailwindcss", "vite", "supabase", "postgresql"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Lighthouse Score", "value": "99/100", "detail": "Target Core Web Vitals benchmark (concept spec)"},
      {"label": "LCP Speed", "value": "0.8s", "detail": "Route-split bundle and edge-cached delivery target"},
      {"label": "Onboarding Flow", "value": "3 Steps", "detail": "Guided setup from workspace creation to live board"}
    ]'::jsonb,
    true,
    true,
    'published',
    1
  ),
  (
    'aurelia-botanicals-scale',
    'Aurelia Botanicals',
    'Aurelia Botanicals (Concept)',
    'D2C Skincare & Beauty',
    'Performance Marketing',
    'Meta Ads, TikTok Ads, Funnel CRO, Server-Side Tracking',
    '12 Weeks · Concept Showcase',
    'A full-funnel paid social and landing page acquisition framework designed to scale D2C skincare revenue without eroding blended efficiency.',
    'visual-navy',
    NULL,
    NULL,
    NULL,
    '["meta-ads", "tiktok-ads", "ga4", "gtm", "looker-studio", "hotjar"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Target ROAS", "value": "4.1x", "detail": "Concept blended benchmark across prospecting and retargeting"},
      {"label": "CPA Efficiency", "value": "-32%", "detail": "Projected acquisition lift via creative sprints and faster LPs"},
      {"label": "Creative Matrix", "value": "18 Hooks", "detail": "Structured UGC and static ad angles per testing cycle"}
    ]'::jsonb,
    true,
    true,
    'published',
    2
  ),
  (
    'veloce-commerce-engine',
    'Veloce Storefront',
    'Veloce Supply Co. (Concept)',
    'Modern Retail & Commerce',
    'Web Development',
    'Headless Storefront, Checkout UX, Performance Engineering',
    '10 Weeks · Concept Showcase',
    'A modular headless storefront and instant-filter catalog built to eliminate mobile checkout friction and improve organic discovery.',
    'visual-violet',
    NULL,
    NULL,
    NULL,
    '["nextjs", "typescript", "tailwindcss", "prisma", "figma", "vercel"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Mobile Speed", "value": "97/100", "detail": "SSR catalog rendering with responsive image optimization"},
      {"label": "Checkout Views", "value": "2 Steps", "detail": "Inline validation and streamlined order summary"},
      {"label": "JS Overhead", "value": "-44%", "detail": "Zero heavy third-party carousel dependencies"}
    ]'::jsonb,
    true,
    true,
    'published',
    3
  ),
  (
    'bumimedika-demand-engine',
    'BumiMedika Clinics',
    'BumiMedika Group (Concept)',
    'Healthcare & Specialist Clinics',
    'Performance Marketing',
    'Google Search Ads, Conversion Landing Pages, CRM Attribution',
    '16 Weeks · Concept Showcase',
    'A high-intent Google Search and appointment funnel connecting specialty healthcare demand directly to verified clinic bookings.',
    'visual-cream',
    NULL,
    NULL,
    NULL,
    '["google-ads", "ga4", "gtm", "hubspot", "semrush", "looker-studio"]'::jsonb,
    '[]'::jsonb,
    '[
      {"label": "Intent Focus", "value": "Exact Match", "detail": "Treatment-specific keyword clusters with tight negative lists"},
      {"label": "CRM Sync", "value": "100%", "detail": "Offline appointment status piped back for bid optimization"},
      {"label": "Booking Form", "value": "4 Fields", "detail": "Mobile-first slot confirmation and WhatsApp handoff"}
    ]'::jsonb,
    true,
    false,
    'published',
    4
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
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
  sort_order = EXCLUDED.sort_order;

-- 3. Upsert 6 project-specific case study sections per project (24 rows)
WITH section_seed(slug, section_key, section_label, heading, text, is_notice, sort_order) AS (
  VALUES
    -- KaryaFlow Workspace
    ('karyaflow-workspace', 'overview', '01 Overview', 'Client background', 'KaryaFlow was designed to replace fragmented spreadsheets and manual invoicing for boutique agencies and distributed product teams. Every workspace surfaces project velocity, milestone approvals, and billing health in one unified interface.', false, 1),
    ('karyaflow-workspace', 'challenge', '02 Challenge', 'Business challenge', 'SaaS productivity tools frequently suffer from slow dashboard hydration, permissive multi-tenant data leaks, and steep onboarding curves that stall trial-to-paid activation before teams ever invite a client.', false, 2),
    ('karyaflow-workspace', 'strategy', '03 Strategy', 'Architectural approach', 'We structured the application around strict tenant isolation via PostgreSQL Row Level Security, role-scoped navigation, and a progressive three-step onboarding flow that brings users to a working client board in under five minutes.', false, 3),
    ('karyaflow-workspace', 'execution', '04 Execution', 'Engineering & design system', 'Built with React, TypeScript, Tailwind CSS, and Vite with route-based code splitting and an immutable token design system. Supabase Auth and PostgreSQL handle workspace memberships, audit trails, and real-time billing status synchronization.', false, 4),
    ('karyaflow-workspace', 'results', '05 Results', 'Benchmark targets', 'Concept project showcase — metric cards above illustrate target architecture and Lighthouse benchmarks, not claimed historical client revenue.', true, 5),
    ('karyaflow-workspace', 'learnings', '06 Learnings', 'Key engineering learnings', 'Perceived speed in B2B software comes from architectural restraint: keeping client bundles lean, enforcing database security close to the data, and stripping non-essential chrome from first-run workflows.', false, 6),

    -- Aurelia Botanicals
    ('aurelia-botanicals-scale', 'overview', '01 Overview', 'Brand & growth context', 'Aurelia Botanicals represents a clean-formulation D2C skincare line ready to move beyond organic social reach into predictable, profitable paid customer acquisition across Meta and TikTok.', false, 1),
    ('aurelia-botanicals-scale', 'challenge', '02 Challenge', 'Acquisition bottlenecks', 'Rising CPMs, post-iOS14 attribution gaps, and generic homepage traffic caused inconsistent acquisition costs and made it difficult to distinguish winning creative angles from platform reporting noise.', false, 2),
    ('aurelia-botanicals-scale', 'strategy', '03 Strategy', 'Full-funnel paid media strategy', 'We separated top-of-funnel education from bottom-of-funnel offer conversion, pairing dedicated routine-focused landing pages with structured weekly creative testing sprints across problem-aware and solution-aware cohorts.', false, 3),
    ('aurelia-botanicals-scale', 'execution', '04 Execution', 'Tracking, creative & CRO', 'Meta Ads and TikTok Ads campaigns were anchored by server-side Conversion API events via Google Tag Manager and GA4. Scroll depth and friction points tracked in Hotjar fed directly into landing copy iterations, while Looker Studio consolidated blended MER and ROAS.', false, 4),
    ('aurelia-botanicals-scale', 'results', '05 Results', 'Benchmark targets', 'Concept project showcase — metric cards above illustrate target funnel and ROAS benchmarks, not claimed historical client revenue.', true, 5),
    ('aurelia-botanicals-scale', 'learnings', '06 Learnings', 'Key growth learnings', 'Scaling D2C paid social reliably depends less on micro-bidding tweaks and more on matching creative hooks, landing page speed, and resilient first-party event tracking.', false, 6),

    -- Veloce Storefront
    ('veloce-commerce-engine', 'overview', '01 Overview', 'Commerce context', 'Veloce Supply Co. showcases a headless retail storefront crafted for high-SKU lifestyle and cycling gear, balancing editorial brand storytelling with fast, distraction-free mobile purchasing.', false, 1),
    ('veloce-commerce-engine', 'challenge', '02 Challenge', 'Mobile friction & bloat', 'Legacy monolith templates weighed down product listing pages with bloated JavaScript sliders, causing sluggish filter interactions on mobile networks and high cart abandonment at multi-page checkout forms.', false, 2),
    ('veloce-commerce-engine', 'strategy', '03 Strategy', 'Headless commerce architecture', 'We decoupled the presentation layer to stream server-rendered catalog routes, keep client hydration minimal, and compress the path from variant selection to confirmation into a clean two-step inline checkout.', false, 3),
    ('veloce-commerce-engine', 'execution', '04 Execution', 'Storefront & checkout execution', 'Engineered with Next.js, TypeScript, Tailwind CSS, and Prisma from Figma component specs, deployed on Vercel edge caching. URL-synced catalog filters, optimistic cart drawers, and strict asset budgets eliminated layout shift across viewports.', false, 4),
    ('veloce-commerce-engine', 'results', '05 Results', 'Benchmark targets', 'Concept project showcase — metric cards above illustrate target storefront speed and engineering benchmarks, not claimed historical client revenue.', true, 5),
    ('veloce-commerce-engine', 'learnings', '06 Learnings', 'Key engineering learnings', 'Mobile commerce conversion improves immediately when product filtering feels instantaneous and every unnecessary third-party script is audited against a strict performance budget.', false, 6),

    -- BumiMedika Clinics
    ('bumimedika-demand-engine', 'overview', '01 Overview', 'Healthcare demand context', 'BumiMedika Group models a multi-branch specialist clinic network looking to capture urgent, high-intent local search demand for consultations and diagnostic screenings without wasted ad spend.', false, 1),
    ('bumimedika-demand-engine', 'challenge', '02 Challenge', 'Lead quality & attribution', 'Broad keyword targeting attracted informational queries that rarely turned into booked visits, while disconnected spreadsheets between ad clicks and clinic front-desk confirmations blinded campaign bidding.', false, 2),
    ('bumimedika-demand-engine', 'strategy', '03 Strategy', 'Search intent & booking funnel', 'We built tightly segmented exact-match Google Search ad groups around specific treatments and branch locations, paired with dedicated appointment landing pages tailored to patient trust and clear scheduling.', false, 3),
    ('bumimedika-demand-engine', 'execution', '04 Execution', 'Campaign & CRM integration', 'Keyword research in SEMrush shaped single-intent campaign clusters in Google Ads, instrumented through GTM and GA4 conversion goals. Confirmed patient bookings inside HubSpot CRM closed the feedback loop in Looker Studio dashboards for bid optimization.', false, 4),
    ('bumimedika-demand-engine', 'results', '05 Results', 'Benchmark targets', 'Concept project showcase — metric cards above illustrate target demand-capture and attribution benchmarks, not claimed historical client revenue.', true, 5),
    ('bumimedika-demand-engine', 'learnings', '06 Learnings', 'Key growth learnings', 'Healthcare demand capture thrives on precision: matching treatment-level search intent with frictionless mobile booking and feeding real offline confirmation signals back into ad platforms.', false, 6)
)
INSERT INTO public.case_study_sections (
  project_id,
  section_key,
  section_label,
  heading,
  text,
  is_notice,
  sort_order
)
SELECT
  p.id,
  s.section_key,
  s.section_label,
  s.heading,
  s.text,
  s.is_notice,
  s.sort_order
FROM section_seed s
JOIN public.projects p ON p.slug = s.slug
ON CONFLICT (project_id, section_key) DO UPDATE SET
  section_label = EXCLUDED.section_label,
  heading = EXCLUDED.heading,
  text = EXCLUDED.text,
  is_notice = EXCLUDED.is_notice,
  sort_order = EXCLUDED.sort_order;
