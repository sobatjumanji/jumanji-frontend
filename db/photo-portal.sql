BEGIN;

CREATE SCHEMA IF NOT EXISTS photo_portal;
REVOKE ALL ON SCHEMA photo_portal FROM PUBLIC;

CREATE TABLE IF NOT EXISTS photo_portal.scopes (
  slug text PRIMARY KEY,
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('campus', 'committee')),
  UNIQUE (slug, kind)
);

CREATE TABLE IF NOT EXISTS photo_portal.people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope text NOT NULL,
  scope_kind text GENERATED ALWAYS AS (
    CASE WHEN role IN ('soji', 'koji') THEN 'campus' ELSE 'committee' END
  ) STORED,
  role text NOT NULL CHECK (role IN ('soji', 'koji', 'panitia')),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  detail text NOT NULL DEFAULT '' CHECK (char_length(detail) <= 120),
  uploaded_at timestamptz,
  drive_file_id text UNIQUE,
  r2_object_key text,
  soji_public boolean NOT NULL DEFAULT false,
  photo_adjust jsonb,
  CONSTRAINT people_photo_storage_check CHECK (
    num_nonnulls(drive_file_id, r2_object_key) = CASE WHEN uploaded_at IS NULL THEN 0 ELSE 1 END
  ),
  FOREIGN KEY (scope, scope_kind) REFERENCES photo_portal.scopes (slug, kind)
);

CREATE UNIQUE INDEX IF NOT EXISTS photo_portal_one_koji_per_campus
  ON photo_portal.people (scope) WHERE role = 'koji';
CREATE INDEX IF NOT EXISTS photo_portal_people_scope ON photo_portal.people (scope);
CREATE UNIQUE INDEX IF NOT EXISTS photo_portal_people_r2_object_key
  ON photo_portal.people (r2_object_key) WHERE r2_object_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS photo_portal.access_limits (
  key text PRIMARY KEY,
  attempts integer NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS photo_portal_expiry ON photo_portal.access_limits (expires_at);

ALTER TABLE photo_portal.scopes ENABLE ROW LEVEL SECURITY;
ALTER TABLE photo_portal.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE photo_portal.access_limits ENABLE ROW LEVEL SECURITY;

INSERT INTO photo_portal.scopes (slug, name, kind) VALUES
  ('unesa', 'Universitas Negeri Surabaya', 'campus'),
  ('unair', 'Universitas Airlangga', 'campus'),
  ('its', 'Institut Teknologi Sepuluh Nopember', 'campus'),
  ('ub', 'Universitas Brawijaya (FPIK)', 'campus'),
  ('polinema', 'Politeknik Negeri Malang', 'campus'),
  ('umj', 'Universitas Muhammadiyah Jember', 'campus'),
  ('uinkhas', 'UIN Kiai Haji Achmad Siddiq Jember', 'campus'),
  ('uinsuka', 'UIN Sunan Kalijaga Yogyakarta', 'campus'),
  ('ui', 'Universitas Indonesia', 'campus'),
  ('polije', 'Politeknik Negeri Jember', 'campus'),
  ('unpad', 'Universitas Padjadjaran', 'campus'),
  ('itb', 'Institut Teknologi Bandung', 'campus'),
  ('unej', 'Universitas Jember', 'campus'),
  ('uinma', 'UIN Maulana Malik Ibrahim Malang', 'campus'),
  ('ugm', 'Universitas Gadjah Mada', 'campus'),
  ('um', 'Universitas Negeri Malang', 'campus'),
  ('uinsa', 'UIN Sunan Ampel Surabaya', 'campus'),
  ('uny', 'Universitas Negeri Yogyakarta', 'campus'),
  ('ipb', 'Institut Pertanian Bogor', 'campus'),
  ('poltekkes', 'Poltekkes Kemenkes Malang', 'campus'),
  ('uns', 'Universitas Sebelas Maret', 'campus'),
  ('pens', 'Politeknik Elektronika Negeri Surabaya', 'campus'),
  ('udayana', 'Universitas Udayana', 'campus'),
  ('uinwasongo', 'UIN Walisongo Semarang', 'campus'),
  ('tel-u', 'Universitas Telkom', 'campus'),
  ('panitia', 'Panitia Jumanji', 'committee')
ON CONFLICT (slug) DO NOTHING;

COMMIT;
