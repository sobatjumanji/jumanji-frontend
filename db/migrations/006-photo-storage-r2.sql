BEGIN;

ALTER TABLE photo_portal.people
  ADD COLUMN IF NOT EXISTS r2_object_key text,
  DROP CONSTRAINT IF EXISTS people_check,
  DROP CONSTRAINT IF EXISTS people_photo_storage_check;

CREATE UNIQUE INDEX IF NOT EXISTS photo_portal_people_r2_object_key
  ON photo_portal.people (r2_object_key) WHERE r2_object_key IS NOT NULL;

ALTER TABLE photo_portal.people
  ADD CONSTRAINT people_photo_storage_check CHECK (
    num_nonnulls(drive_file_id, r2_object_key) = CASE WHEN uploaded_at IS NULL THEN 0 ELSE 1 END
  );

COMMIT;
