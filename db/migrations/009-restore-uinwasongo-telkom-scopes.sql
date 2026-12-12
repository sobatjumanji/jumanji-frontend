BEGIN;

-- Restore UIN Walisongo and Telkom University scopes added in the final HR revision.
INSERT INTO photo_portal.scopes (slug, name, kind) VALUES
  ('uinwasongo', 'UIN Walisongo Semarang', 'campus'),
  ('tel-u', 'Universitas Telkom', 'campus')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO photo_portal.people (scope, role, name, detail) VALUES
  ('uinwasongo', 'koji', 'Arsyadanias Sattar', 'Angkatan 26'),
  ('tel-u', 'koji', 'Alfi Hazimul Fikri', 'Angkatan 26')
ON CONFLICT (scope) WHERE role = 'koji' DO NOTHING;

COMMIT;
