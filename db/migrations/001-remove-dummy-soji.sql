BEGIN;

-- Dropping the flag also drops its check constraint and partial unique index.
-- Existing Soji rows and upload metadata are left intact.
ALTER TABLE photo_portal.people DROP COLUMN IF EXISTS is_mock;

COMMIT;
