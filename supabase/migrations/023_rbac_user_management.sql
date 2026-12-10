-- 023_rbac_user_management.sql
-- Expand public.admin_users for Role-Based Access Control (RBAC) and granular RLS policies.

ALTER TABLE public.admin_users
  ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS job_title text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS birth_date date,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Ensure existing owner/admin rows keep full Super Admin access and active status.
UPDATE public.admin_users
SET
  role = 'super_admin',
  is_active = true,
  full_name = CASE WHEN trim(full_name) = '' THEN split_part(email, '@', 1) ELSE full_name END,
  job_title = CASE WHEN trim(job_title) = '' THEN 'Owner / Super Admin' ELSE job_title END,
  permissions = '["overview","leads","projects","services","insights","pages","media","settings","users"]'::jsonb
WHERE role IN ('admin', 'super_admin');

-- SECURITY DEFINER helpers avoid recursive RLS lookup on admin_users while enforcing active status.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = (SELECT auth.uid())
      AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = (SELECT auth.uid())
      AND is_active = true
      AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.has_admin_permission(perm text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = (SELECT auth.uid())
      AND is_active = true
      AND (
        role IN ('admin', 'super_admin')
        OR permissions ? perm
      )
  );
$$;

-- 1. admin_users policies
DROP POLICY IF EXISTS admin_users_select_self_or_admin ON public.admin_users;
DROP POLICY IF EXISTS admin_users_select_self_or_super ON public.admin_users;
DROP POLICY IF EXISTS admin_users_super_insert ON public.admin_users;
DROP POLICY IF EXISTS admin_users_super_update ON public.admin_users;
DROP POLICY IF EXISTS admin_users_super_delete ON public.admin_users;

CREATE POLICY admin_users_select_self_or_super ON public.admin_users
  FOR SELECT
  USING (user_id = (SELECT auth.uid()) OR public.is_super_admin());

CREATE POLICY admin_users_super_insert ON public.admin_users
  FOR INSERT
  WITH CHECK (public.is_super_admin());

CREATE POLICY admin_users_super_update ON public.admin_users
  FOR UPDATE
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY admin_users_super_delete ON public.admin_users
  FOR DELETE
  USING (public.is_super_admin() AND user_id <> (SELECT auth.uid()));

-- 2. leads policies ('leads')
DROP POLICY IF EXISTS leads_admin_select ON public.leads;
DROP POLICY IF EXISTS leads_admin_update ON public.leads;
DROP POLICY IF EXISTS leads_admin_delete ON public.leads;

CREATE POLICY leads_admin_select ON public.leads
  FOR SELECT
  USING (public.has_admin_permission('leads'));

CREATE POLICY leads_admin_update ON public.leads
  FOR UPDATE
  USING (public.has_admin_permission('leads'))
  WITH CHECK (public.has_admin_permission('leads'));

CREATE POLICY leads_admin_delete ON public.leads
  FOR DELETE
  USING (public.has_admin_permission('leads'));

-- 3. insights policies ('insights')
DROP POLICY IF EXISTS insights_public_read_published ON public.insights;
DROP POLICY IF EXISTS insights_admin_insert ON public.insights;
DROP POLICY IF EXISTS insights_admin_update ON public.insights;
DROP POLICY IF EXISTS insights_admin_delete ON public.insights;

CREATE POLICY insights_public_read_published ON public.insights
  FOR SELECT
  USING (status = 'published' OR public.has_admin_permission('insights'));

CREATE POLICY insights_admin_insert ON public.insights
  FOR INSERT
  WITH CHECK (public.has_admin_permission('insights'));

CREATE POLICY insights_admin_update ON public.insights
  FOR UPDATE
  USING (public.has_admin_permission('insights'))
  WITH CHECK (public.has_admin_permission('insights'));

CREATE POLICY insights_admin_delete ON public.insights
  FOR DELETE
  USING (public.has_admin_permission('insights'));

-- 4. projects & case_study_sections policies ('projects')
DROP POLICY IF EXISTS projects_public_read_published ON public.projects;
DROP POLICY IF EXISTS projects_admin_insert ON public.projects;
DROP POLICY IF EXISTS projects_admin_update ON public.projects;
DROP POLICY IF EXISTS projects_admin_delete ON public.projects;

CREATE POLICY projects_public_read_published ON public.projects
  FOR SELECT
  USING (status = 'published' OR public.has_admin_permission('projects'));

CREATE POLICY projects_admin_insert ON public.projects
  FOR INSERT
  WITH CHECK (public.has_admin_permission('projects'));

CREATE POLICY projects_admin_update ON public.projects
  FOR UPDATE
  USING (public.has_admin_permission('projects'))
  WITH CHECK (public.has_admin_permission('projects'));

CREATE POLICY projects_admin_delete ON public.projects
  FOR DELETE
  USING (public.has_admin_permission('projects'));

DROP POLICY IF EXISTS case_study_sections_public_read_published ON public.case_study_sections;
DROP POLICY IF EXISTS case_study_sections_admin_insert ON public.case_study_sections;
DROP POLICY IF EXISTS case_study_sections_admin_update ON public.case_study_sections;
DROP POLICY IF EXISTS case_study_sections_admin_delete ON public.case_study_sections;

CREATE POLICY case_study_sections_public_read_published ON public.case_study_sections
  FOR SELECT
  USING (
    public.has_admin_permission('projects')
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = case_study_sections.project_id
        AND p.status = 'published'
    )
  );

CREATE POLICY case_study_sections_admin_insert ON public.case_study_sections
  FOR INSERT
  WITH CHECK (public.has_admin_permission('projects'));

CREATE POLICY case_study_sections_admin_update ON public.case_study_sections
  FOR UPDATE
  USING (public.has_admin_permission('projects'))
  WITH CHECK (public.has_admin_permission('projects'));

CREATE POLICY case_study_sections_admin_delete ON public.case_study_sections
  FOR DELETE
  USING (public.has_admin_permission('projects'));

-- 5. page_contents policies ('pages' or slug='services' for 'services')
DROP POLICY IF EXISTS page_contents_admin_insert ON public.page_contents;
DROP POLICY IF EXISTS page_contents_admin_update ON public.page_contents;
DROP POLICY IF EXISTS page_contents_admin_delete ON public.page_contents;

CREATE POLICY page_contents_admin_insert ON public.page_contents
  FOR INSERT
  WITH CHECK (
    public.has_admin_permission('pages')
    OR (slug = 'services' AND public.has_admin_permission('services'))
  );

CREATE POLICY page_contents_admin_update ON public.page_contents
  FOR UPDATE
  USING (
    public.has_admin_permission('pages')
    OR (slug = 'services' AND public.has_admin_permission('services'))
  )
  WITH CHECK (
    public.has_admin_permission('pages')
    OR (slug = 'services' AND public.has_admin_permission('services'))
  );

CREATE POLICY page_contents_admin_delete ON public.page_contents
  FOR DELETE
  USING (
    public.has_admin_permission('pages')
    OR (slug = 'services' AND public.has_admin_permission('services'))
  );

-- 6. site_settings policies ('settings')
DROP POLICY IF EXISTS site_settings_admin_insert ON public.site_settings;
DROP POLICY IF EXISTS site_settings_admin_update ON public.site_settings;
DROP POLICY IF EXISTS site_settings_admin_delete ON public.site_settings;

CREATE POLICY site_settings_admin_insert ON public.site_settings
  FOR INSERT
  WITH CHECK (public.has_admin_permission('settings'));

CREATE POLICY site_settings_admin_update ON public.site_settings
  FOR UPDATE
  USING (public.has_admin_permission('settings'))
  WITH CHECK (public.has_admin_permission('settings'));

CREATE POLICY site_settings_admin_delete ON public.site_settings
  FOR DELETE
  USING (public.has_admin_permission('settings'));

-- 7. storage.objects policies ('media' bucket for media/insights/projects/pages uploaders)
DROP POLICY IF EXISTS media_admin_insert ON storage.objects;
DROP POLICY IF EXISTS media_admin_update ON storage.objects;
DROP POLICY IF EXISTS media_admin_delete ON storage.objects;

CREATE POLICY media_admin_insert ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'media'
    AND (
      public.has_admin_permission('media')
      OR public.has_admin_permission('insights')
      OR public.has_admin_permission('projects')
      OR public.has_admin_permission('pages')
    )
  );

CREATE POLICY media_admin_update ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'media'
    AND (
      public.has_admin_permission('media')
      OR public.has_admin_permission('insights')
      OR public.has_admin_permission('projects')
      OR public.has_admin_permission('pages')
    )
  )
  WITH CHECK (
    bucket_id = 'media'
    AND (
      public.has_admin_permission('media')
      OR public.has_admin_permission('insights')
      OR public.has_admin_permission('projects')
      OR public.has_admin_permission('pages')
    )
  );

CREATE POLICY media_admin_delete ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'media'
    AND (
      public.has_admin_permission('media')
      OR public.has_admin_permission('insights')
      OR public.has_admin_permission('projects')
      OR public.has_admin_permission('pages')
    )
  );
