BEGIN;

ALTER TABLE photo_portal.people
  ADD COLUMN IF NOT EXISTS photo_adjust jsonb;

COMMIT;
