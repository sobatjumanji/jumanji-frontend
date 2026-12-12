BEGIN;

INSERT INTO photo_portal.scopes (slug, name, kind)
VALUES ('udayana', 'Universitas Udayana', 'campus')
ON CONFLICT (slug) DO NOTHING;

-- Keep the former Koji's uploads attached to the original participant.
UPDATE photo_portal.people
SET role = 'soji', soji_public = false
WHERE scope = 'uinma' AND role = 'koji' AND name = 'Ferdyan Fauzi Al Hafidzi';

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
  ('udayana', 'koji', 'Restu Indra Luqman')
ON CONFLICT (scope) WHERE role = 'koji' DO NOTHING;

COMMIT;
