ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS mockup_style text NOT NULL DEFAULT 'none'
  CHECK (mockup_style IN ('none', 'slate-macbook', 'studio-glass'));
