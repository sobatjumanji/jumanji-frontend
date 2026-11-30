BEGIN;

-- The foreign key prevents removal if the scope still has participants.
DELETE FROM photo_portal.scopes WHERE slug = 'tel-u' AND kind = 'campus';

COMMIT;
