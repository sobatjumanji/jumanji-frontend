BEGIN;

INSERT INTO photo_portal.scopes (slug, name, kind) VALUES
  ('pens', 'Politeknik Elektronika Negeri Surabaya', 'campus')
ON CONFLICT (slug) DO NOTHING;

COMMIT;
