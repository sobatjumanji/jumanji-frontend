BEGIN;

ALTER TABLE photo_portal.people DROP CONSTRAINT IF EXISTS people_role_check;
UPDATE photo_portal.people SET role = 'panitia' WHERE role IN ('minji', 'panji', 'pacil', 'koorwil');
ALTER TABLE photo_portal.people
  ADD CONSTRAINT people_role_check CHECK (role IN ('soji', 'koji', 'panitia'));

CREATE TEMP TABLE panitia_roster (name text NOT NULL, detail text NOT NULL) ON COMMIT DROP;
INSERT INTO panitia_roster (name, detail) VALUES
  ('Khalyla Khansa Faizza Rachman', 'Ketua Panitia'),
  ('Fakhri Ahmad Laqia', 'Wakil Ketua Panitia'),
  ('Queen Fahriza Putri', 'Sekretaris'),
  ('Rofid Zain Nazar', 'Sekretaris · Koordinator Sie Acara'),
  ('Chintiya Pratiwi', 'Bendahara'),
  ('Nadindra Nasywazura Ramadhani', 'Bendahara · Pacil'),
  ('Aulia Mahira Yumna', 'Anggota Sie Acara'),
  ('Muhammad Ilfan Enggal Wijaya', 'Anggota Sie Acara'),
  ('Takasi Wildan Heavenly', 'Anggota Sie Acara'),
  ('Canaya Awahita Aykko', 'Anggota Sie Acara'),
  ('Azzam Rabbani Muhida', 'Anggota Sie Acara · Pacil'),
  ('Ahmad Zainul Rafi', 'Koordinator Sie Humas'),
  ('Pratiwi Amanda Kurniasani', 'Anggota Sie Humas'),
  ('Zachary Al Farabi Hidayat', 'Anggota Sie Humas'),
  ('Nathania Malinda Dewi', 'Anggota Sie Humas'),
  ('Mohammad Ghailaan Nur Syahdan', 'Anggota Sie Humas · Pacil'),
  ('Muhammad Alfito Raihanata', 'Koordinator Sie PDD'),
  ('Fahmela Endita Kirana', 'Anggota Sie PDD'),
  ('Ananda Nurisyifa Puspita', 'Anggota Sie PDD'),
  ('Khalidah Novelina Khoirun Nisa''', 'Anggota Sie PDD'),
  ('Hilmiya Royya Khoirunnisa', 'Anggota Sie PDD'),
  ('Putri Callista Maharani', 'Anggota Sie PDD'),
  ('Vania Zalika Az-zahra', 'Anggota Sie PDD'),
  ('Nabila Saschia Hadiputri', 'Anggota Sie PDD'),
  ('S. Aisyah Rizqi Ramadhani', 'Anggota Sie PDD'),
  ('Quinsa Nainy Putri', 'Anggota Sie PDD · Pacil'),
  ('Ahmad Dani Hamdan Fadloilur Rohim', 'Koordinator Sie Perlengkapan'),
  ('Divandra Andika Asari', 'Anggota Sie Perlengkapan'),
  ('Liliana Asyifau Nafisah Salim', 'Anggota Sie Perlengkapan'),
  ('Maulidia Ayusukma', 'Anggota Sie Perlengkapan · Pacil'),
  ('M.Ghifari Java Al Mughni', 'Anggota Sie Perlengkapan · Pacil'),
  ('Abdullah Salman', 'Koordinator Koorlap'),
  ('Carissa Fairuzzah', 'Anggota Koorlap'),
  ('Alya Kirana Fahlevi', 'Anggota Koorlap'),
  ('M. Fadhillah Sani', 'Anggota Koorlap'),
  ('Ezar Iago Hermanto', 'Koordinator Media IT'),
  ('Ashraf Abdullah Achmad', 'Anggota Media IT');

UPDATE photo_portal.people existing
SET detail = roster.detail
FROM panitia_roster roster
WHERE existing.scope = 'panitia' AND lower(existing.name) = lower(roster.name) AND existing.detail = '';

INSERT INTO photo_portal.people (scope, role, name, detail)
SELECT 'panitia', 'panitia', roster.name, roster.detail
FROM panitia_roster roster
WHERE NOT EXISTS (
  SELECT 1 FROM photo_portal.people existing
  WHERE existing.scope = 'panitia' AND lower(existing.name) = lower(roster.name)
);

COMMIT;
