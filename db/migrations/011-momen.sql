BEGIN;

CREATE SCHEMA IF NOT EXISTS momen;
REVOKE ALL ON SCHEMA momen FROM PUBLIC;

CREATE TABLE IF NOT EXISTS momen.participants (
  nis text PRIMARY KEY CHECK (nis ~ '^24[0-9]{4}$'),
  username text NOT NULL CHECK (char_length(username) BETWEEN 1 AND 24),
  kelas text NOT NULL CHECK (char_length(kelas) BETWEEN 1 AND 24),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS momen.moments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nis text NOT NULL UNIQUE REFERENCES momen.participants (nis) ON DELETE CASCADE,
  username text NOT NULL CHECK (char_length(username) BETWEEN 1 AND 24),
  kelas text NOT NULL CHECK (char_length(kelas) BETWEEN 1 AND 24),
  caption text NOT NULL DEFAULT '' CHECK (char_length(caption) <= 80),
  template text NOT NULL DEFAULT 'classic'
    CHECK (template IN ('classic', 'night', 'sticker', 'passport', 'minimal')),
  swapped boolean NOT NULL DEFAULT false,
  primary_r2_key text,
  secondary_r2_key text,
  primary_blob bytea,
  secondary_blob bytea,
  is_hidden boolean NOT NULL DEFAULT false,
  is_panitia_pick boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT momen_storage_check CHECK (
    (primary_r2_key IS NOT NULL AND secondary_r2_key IS NOT NULL AND primary_blob IS NULL AND secondary_blob IS NULL)
    OR (primary_r2_key IS NULL AND secondary_r2_key IS NULL AND primary_blob IS NOT NULL AND secondary_blob IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS momen_moments_public_idx
  ON momen.moments (created_at DESC) WHERE NOT is_hidden;

CREATE TABLE IF NOT EXISTS momen.likes (
  moment_id uuid NOT NULL REFERENCES momen.moments (id) ON DELETE CASCADE,
  nis text NOT NULL REFERENCES momen.participants (nis) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (moment_id, nis)
);

CREATE INDEX IF NOT EXISTS momen_likes_moment_idx ON momen.likes (moment_id);

CREATE TABLE IF NOT EXISTS momen.rate_limits (
  key text PRIMARY KEY,
  attempts integer NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS momen_rate_limits_expiry_idx ON momen.rate_limits (expires_at);

ALTER TABLE momen.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE momen.moments ENABLE ROW LEVEL SECURITY;
ALTER TABLE momen.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE momen.rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE momen.participants FROM PUBLIC;
REVOKE ALL ON TABLE momen.moments FROM PUBLIC;
REVOKE ALL ON TABLE momen.likes FROM PUBLIC;
REVOKE ALL ON TABLE momen.rate_limits FROM PUBLIC;

COMMIT;
