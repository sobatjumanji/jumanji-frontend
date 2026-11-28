BEGIN;

-- Existing projects: add the new scopes without touching people or uploads.
INSERT INTO photo_portal.scopes (slug, name, kind) VALUES
  ('poltekkes', 'Poltekkes Kemenkes Malang', 'campus'),
  ('uns', 'Universitas Sebelas Maret', 'campus')
ON CONFLICT (slug) DO NOTHING;

-- Retired scopes and their uploads remain in the database for retention.
COMMIT;
