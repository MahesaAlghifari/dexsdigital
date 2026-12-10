-- 025_grant_table_privileges.sql
-- Ensure PostgreSQL schema and table privileges exist for anon and authenticated roles alongside RLS policies.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Publicly readable tables (filtered by RLS policies)
GRANT SELECT ON TABLE
  public.site_settings,
  public.page_contents,
  public.projects,
  public.case_study_sections,
  public.insights
TO anon, authenticated;

-- Public contact/newsletter submissions (INSERT only for anon; RLS restricts SELECT/UPDATE/DELETE to authorized admins)
GRANT INSERT ON TABLE public.leads TO anon, authenticated;

-- Authenticated admin CRUD (enforced by granular RBAC RLS policies in 023_rbac_user_management.sql)
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.site_settings,
  public.page_contents,
  public.projects,
  public.case_study_sections,
  public.insights
TO authenticated;

GRANT SELECT, UPDATE, DELETE ON TABLE public.leads TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.admin_users TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
