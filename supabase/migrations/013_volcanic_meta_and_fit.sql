-- Optional top-left / top-right corner labels for volcanic-laptop backdrop
-- and screen fit mode ('auto' | 'cover' | 'ambient-wrap') for all mockups.
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS mockup_backdrop_left text,
  ADD COLUMN IF NOT EXISTS mockup_backdrop_right text,
  ADD COLUMN IF NOT EXISTS mockup_fit text;
