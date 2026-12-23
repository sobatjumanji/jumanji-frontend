BEGIN;

INSERT INTO photo_portal.scopes (slug, name, kind) VALUES
  ('uinwasongo', 'UIN Walisongo Semarang', 'campus'),
  ('tel-u', 'Universitas Telkom', 'campus'),
  ('udayana', 'Universitas Udayana', 'campus'),
  ('uns', 'Universitas Sebelas Maret', 'campus'),
  ('pens', 'Politeknik Elektronika Negeri Surabaya', 'campus')
ON CONFLICT (slug) DO NOTHING;

-- Keep the former coordinator's row and upload attached to the same person.
UPDATE photo_portal.people
SET role = 'soji', soji_public = false
WHERE scope = 'uinma' AND role = 'koji' AND name = 'Ferdyan Fauzi Al Hafidzi';

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM photo_portal.people
    WHERE scope = 'uinma' AND role = 'koji' AND name <> 'Nabilah Annisa Maydina'
  ) THEN
    RAISE EXCEPTION 'Review the existing UINMA coordinator before running this migration';
  END IF;
END $$;

-- Promote an existing roster entry in place if she is already registered.
WITH candidate AS (
  SELECT id FROM photo_portal.people
  WHERE scope = 'uinma' AND role = 'soji' AND lower(btrim(name)) = 'nabilah annisa maydina'
    AND NOT EXISTS (SELECT 1 FROM photo_portal.people WHERE scope = 'uinma' AND role = 'koji')
  ORDER BY uploaded_at DESC NULLS LAST, id LIMIT 1
)
UPDATE photo_portal.people AS person
SET role = 'koji', name = 'Nabilah Annisa Maydina', soji_public = false
FROM candidate WHERE person.id = candidate.id;

INSERT INTO photo_portal.people (scope, role, name) VALUES
  ('uinma', 'koji', 'Nabilah Annisa Maydina'),
  ('uinwasongo', 'koji', 'Arsyadanias'),
  ('tel-u', 'koji', 'Alfi Hazimul F'),
  ('udayana', 'koji', 'Restu Indra Luqman'),
  ('uns', 'koji', 'Ageng Muhammad Dewantara'),
  ('pens', 'koji', 'MOHAMMAD FAHRI IKBAR')
ON CONFLICT (scope) WHERE role = 'koji' DO NOTHING;

COMMIT;
