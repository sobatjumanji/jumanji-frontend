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
  role text NOT NULL CHECK (role IN ('soji', 'koji', 'minji', 'panji', 'pacil', 'koorwil')),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  detail text NOT NULL DEFAULT '' CHECK (char_length(detail) <= 120),
  is_mock boolean NOT NULL DEFAULT false CHECK (NOT is_mock OR role = 'soji'),
  uploaded_at timestamptz,
  drive_file_id text UNIQUE,
  CHECK ((uploaded_at IS NULL) = (drive_file_id IS NULL)),
  FOREIGN KEY (scope, scope_kind) REFERENCES photo_portal.scopes (slug, kind)
);

CREATE UNIQUE INDEX IF NOT EXISTS photo_portal_one_koji_per_campus
  ON photo_portal.people (scope) WHERE role = 'koji';
CREATE UNIQUE INDEX IF NOT EXISTS photo_portal_one_mock_per_campus
  ON photo_portal.people (scope) WHERE is_mock;
CREATE INDEX IF NOT EXISTS photo_portal_people_scope ON photo_portal.people (scope);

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
  ('uii', 'Universitas Islam Indonesia', 'campus'),
  ('uinwasongo', 'UIN Walisongo Semarang', 'campus'),
  ('uinsyarif', 'UIN Syarif Hidayatullah Jakarta', 'campus'),
  ('uny', 'Universitas Negeri Yogyakarta', 'campus'),
  ('umm', 'Universitas Muhammadiyah Malang', 'campus'),
  ('ipb', 'Institut Pertanian Bogor', 'campus'),
  ('tel-u', 'Universitas Telkom', 'campus'),
  ('panitia', 'Panitia Jumanji', 'committee')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO photo_portal.people (scope, role, name) VALUES
  ('unesa', 'koji', 'Mochamad Ijlal Dzilfakhri'),
  ('unair', 'koji', 'Daniswara Wahyu Prasetya'),
  ('its', 'koji', 'Adi Kurnia Nugroho'),
  ('ub', 'koji', 'Dawam Alfarabbi'),
  ('polinema', 'koji', 'Aldisyah Chaidar Rahman'),
  ('umj', 'koji', 'Juan Amir'),
  ('uinkhas', 'koji', 'Saifana Nuril'),
  ('uinsuka', 'koji', 'Alisa Talita Rafa M'),
  ('ui', 'koji', 'Daffa Akbar Pradana'),
  ('polije', 'koji', 'Sonya Aliya'),
  ('unpad', 'koji', 'Muhammad Ilfan Enggal W'),
  ('itb', 'koji', 'Oryza Adiwidia'),
  ('unej', 'koji', 'Muhammad Irfan Abdillah'),
  ('uinma', 'koji', 'Ferdyan Fauzi Al Hafidzi'),
  ('ugm', 'koji', 'Fakhruddin Ahmad'),
  ('um', 'koji', 'Syifa Naura Zahro'),
  ('uinsa', 'koji', 'Anisa Nadifatul Qolbi'),
  ('uii', 'koji', 'Haikal Faiz'),
  ('uinwasongo', 'koji', 'Arsyadanias'),
  ('uinsyarif', 'koji', 'Naila Puteri Yukiko S'),
  ('uny', 'koji', 'Habibi Ahmad Rafy'),
  ('umm', 'koji', 'Vidra Alfian Rizal Alqaisy'),
  ('ipb', 'koji', 'Abdullah Salman'),
  ('tel-u', 'koji', 'Alfi Hazimul F')
ON CONFLICT (scope) WHERE role = 'koji' DO NOTHING;

INSERT INTO photo_portal.people (scope, role, name, detail, is_mock)
SELECT slug, 'soji', 'Soji Contoh', 'Jurusan Contoh', true
FROM photo_portal.scopes WHERE kind = 'campus'
ON CONFLICT (scope) WHERE is_mock DO NOTHING;

COMMIT;
