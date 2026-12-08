DO $$
DECLARE
  v_con_name text;
BEGIN
  SELECT conname INTO v_con_name
  FROM pg_constraint
  WHERE conrelid = 'public.projects'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%mockup_style%';

  IF v_con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.projects DROP CONSTRAINT %I', v_con_name);
  END IF;
END $$;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_mockup_style_check
  CHECK (
    mockup_style IN (
      'none',
      'slate-macbook',
      'studio-glass',
      'volcanic-laptop',
      'neon-tablet',
      'graphite-laptop'
    )
  );
