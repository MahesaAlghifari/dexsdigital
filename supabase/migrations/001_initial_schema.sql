-- DEXS Studio Website - Initial Supabase Schema, RLS Policies, and Storage
-- Phase 3A Foundation

-- 1. Timestamp trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Admin allowlist & helper
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = (SELECT auth.uid())
  );
$$;

-- 3. Singleton site settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name text NOT NULL,
  tagline text NOT NULL,
  contact_email text NOT NULL,
  response_time_text text NOT NULL,
  copyright_start_year integer NOT NULL DEFAULT 2025,
  work_disclaimer text NOT NULL,
  nav_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  footer_services jsonb NOT NULL DEFAULT '[]'::jsonb,
  footer_company jsonb NOT NULL DEFAULT '[]'::jsonb,
  social_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  legal_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  robots_index boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. JSONB page contents
CREATE TABLE IF NOT EXISTS public.page_contents (
  slug text PRIMARY KEY CHECK (
    slug IN ('home', 'services', 'web-development', 'performance-marketing', 'about', 'contact')
  ),
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_page_contents_updated_at ON public.page_contents;
CREATE TRIGGER trg_page_contents_updated_at
  BEFORE UPDATE ON public.page_contents
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 5. Portfolio projects / case studies
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  industry text NOT NULL,
  category text NOT NULL CHECK (category IN ('Web Development', 'Performance Marketing', 'Digital Experience')),
  services text NOT NULL,
  overview text NOT NULL,
  tone text NOT NULL DEFAULT 'visual-blue' CHECK (tone IN ('visual-blue', 'visual-cream', 'visual-navy', 'visual-violet')),
  cover_image_url text,
  is_fictional boolean NOT NULL DEFAULT true,
  is_featured_home boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_status_sort ON public.projects (status, sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_category_status_sort ON public.projects (category, status, sort_order);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Case study sections (normalized 1-to-many)
CREATE TABLE IF NOT EXISTS public.case_study_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  section_key text NOT NULL,
  section_label text NOT NULL,
  heading text NOT NULL,
  text text NOT NULL,
  is_notice boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE (project_id, section_key)
);

CREATE INDEX IF NOT EXISTS idx_case_study_sections_project_sort ON public.case_study_sections (project_id, sort_order);

-- 7. Insights articles
CREATE TABLE IF NOT EXISTS public.insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  category text NOT NULL,
  published_date text NOT NULL,
  title text NOT NULL,
  excerpt text NOT NULL,
  cover_image_url text,
  body_blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_insights_status_sort ON public.insights (status, sort_order);

DROP TRIGGER IF EXISTS trg_insights_updated_at ON public.insights;
CREATE TRIGGER trg_insights_updated_at
  BEFORE UPDATE ON public.insights
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 8. Contact inquiry leads
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(trim(name)) > 0),
  email text NOT NULL CHECK (email ~* '^\S+@\S+\.\S+$'),
  company text NOT NULL CHECK (length(trim(company)) > 0),
  website text,
  service text NOT NULL CHECK (length(trim(service)) > 0),
  budget text,
  details text NOT NULL CHECK (length(trim(details)) > 0),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'archived')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_status_created ON public.leads (status, created_at DESC);

DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 9. Enable Row Level Security on all tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_study_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- admin_users policies (authenticated self-check or admin only; write via service_role / SQL Editor only)
DROP POLICY IF EXISTS "admin_users_select_self_or_admin" ON public.admin_users;
CREATE POLICY "admin_users_select_self_or_admin"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- site_settings policies
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "site_settings_admin_insert" ON public.site_settings;
CREATE POLICY "site_settings_admin_insert"
  ON public.site_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_settings_admin_update" ON public.site_settings;
CREATE POLICY "site_settings_admin_update"
  ON public.site_settings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_settings_admin_delete" ON public.site_settings;
CREATE POLICY "site_settings_admin_delete"
  ON public.site_settings
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- page_contents policies
DROP POLICY IF EXISTS "page_contents_public_read" ON public.page_contents;
CREATE POLICY "page_contents_public_read"
  ON public.page_contents
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "page_contents_admin_insert" ON public.page_contents;
CREATE POLICY "page_contents_admin_insert"
  ON public.page_contents
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "page_contents_admin_update" ON public.page_contents;
CREATE POLICY "page_contents_admin_update"
  ON public.page_contents
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "page_contents_admin_delete" ON public.page_contents;
CREATE POLICY "page_contents_admin_delete"
  ON public.page_contents
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- projects policies
DROP POLICY IF EXISTS "projects_public_read_published" ON public.projects;
CREATE POLICY "projects_public_read_published"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_insert" ON public.projects;
CREATE POLICY "projects_admin_insert"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_update" ON public.projects;
CREATE POLICY "projects_admin_update"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects_admin_delete" ON public.projects;
CREATE POLICY "projects_admin_delete"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- case_study_sections policies
DROP POLICY IF EXISTS "case_study_sections_public_read_published" ON public.case_study_sections;
CREATE POLICY "case_study_sections_public_read_published"
  ON public.case_study_sections
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.projects p
      WHERE p.id = project_id
        AND p.status = 'published'
    )
  );

DROP POLICY IF EXISTS "case_study_sections_admin_insert" ON public.case_study_sections;
CREATE POLICY "case_study_sections_admin_insert"
  ON public.case_study_sections
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "case_study_sections_admin_update" ON public.case_study_sections;
CREATE POLICY "case_study_sections_admin_update"
  ON public.case_study_sections
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "case_study_sections_admin_delete" ON public.case_study_sections;
CREATE POLICY "case_study_sections_admin_delete"
  ON public.case_study_sections
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- insights policies
DROP POLICY IF EXISTS "insights_public_read_published" ON public.insights;
CREATE POLICY "insights_public_read_published"
  ON public.insights
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "insights_admin_insert" ON public.insights;
CREATE POLICY "insights_admin_insert"
  ON public.insights
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "insights_admin_update" ON public.insights;
CREATE POLICY "insights_admin_update"
  ON public.insights
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "insights_admin_delete" ON public.insights;
CREATE POLICY "insights_admin_delete"
  ON public.insights
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- leads policies (public INSERT constrained to status='new' & admin_notes IS NULL; SELECT/UPDATE/DELETE admin-only)
DROP POLICY IF EXISTS "leads_public_insert" ON public.leads;
CREATE POLICY "leads_public_insert"
  ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new' AND admin_notes IS NULL);

DROP POLICY IF EXISTS "leads_admin_select" ON public.leads;
CREATE POLICY "leads_admin_select"
  ON public.leads
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "leads_admin_update" ON public.leads;
CREATE POLICY "leads_admin_update"
  ON public.leads
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "leads_admin_delete" ON public.leads;
CREATE POLICY "leads_admin_delete"
  ON public.leads
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 10. Storage Bucket `media` & RLS Policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "media_public_read" ON storage.objects;
CREATE POLICY "media_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS "media_admin_insert" ON storage.objects;
CREATE POLICY "media_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "media_admin_update" ON storage.objects;
CREATE POLICY "media_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_admin())
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "media_admin_delete" ON storage.objects;
CREATE POLICY "media_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_admin());
