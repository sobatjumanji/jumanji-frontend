BEGIN;

-- Existing uploads stay private: their upload flow did not ask about publication.
ALTER TABLE photo_portal.people
  ADD COLUMN IF NOT EXISTS soji_public boolean NOT NULL DEFAULT false;

COMMIT;
