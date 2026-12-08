-- 011_update_team_names_and_photo.sql
-- Update teamMembers names/portraits on about page if stored in page_contents JSONB.

UPDATE public.page_contents
SET
  data = jsonb_set(
    data,
    '{teamMembers}',
    COALESCE(
      (
        SELECT jsonb_agg(
          CASE
            WHEN UPPER(TRIM(COALESCE(elem->>'name', ''))) IN ('FALVA PUTRA', 'FALVA FIDELLILAH')
              OR TRIM(COALESCE(elem->>'imageUrl', '')) = '/media/team/falva-putra.webp'
            THEN elem
              || jsonb_build_object(
                   'name', 'FALVA FIDELLILAH',
                   'imageUrl', '/media/team/falva-fidellilah.webp'
                 )
            WHEN UPPER(TRIM(COALESCE(elem->>'name', ''))) IN ('ADITYA PUTRA', 'ADITYA MAULANA')
              OR TRIM(COALESCE(elem->>'imageUrl', '')) = '/media/team/aditya-putra.webp'
            THEN elem
              || jsonb_build_object(
                   'name', 'ADITYA MAULANA',
                   'imageUrl', '/media/team/aditya-maulana.webp'
                 )
            WHEN UPPER(TRIM(COALESCE(elem->>'name', ''))) = 'AFRIZAR KUMAR'
            THEN elem
              || jsonb_build_object('role', 'Founder & CEO Dexs Digital')
            ELSE elem
          END
        )
        FROM jsonb_array_elements(
          CASE
            WHEN jsonb_typeof(data->'teamMembers') = 'array' THEN data->'teamMembers'
            ELSE '[]'::jsonb
          END
        ) AS elem
      ),
      '[]'::jsonb
    ),
    true
  ),
  updated_at = NOW()
WHERE slug = 'about'
  AND jsonb_typeof(data->'teamMembers') = 'array';
