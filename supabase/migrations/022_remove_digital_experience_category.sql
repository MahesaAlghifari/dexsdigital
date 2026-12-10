-- 022_remove_digital_experience_category.sql
-- Migrate any legacy 'Digital Experience' project rows to 'Web Development'
-- and restrict public.projects.category CHECK constraint to Web Development & Performance Marketing.

UPDATE public.projects
SET category = 'Web Development'
WHERE category = 'Digital Experience';

ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_category_check;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_category_check
  CHECK (category IN ('Web Development', 'Performance Marketing'));
