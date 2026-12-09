-- Optional giant editorial backdrop typography displayed behind the laptop lid
-- when mockup_style = 'volcanic-laptop' (max 12 uppercase characters, nullable).
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS mockup_backdrop_text text;
