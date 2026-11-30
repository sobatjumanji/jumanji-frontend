BEGIN;

CREATE SCHEMA merchandise;
REVOKE ALL ON SCHEMA merchandise FROM PUBLIC;
SET LOCAL search_path TO merchandise, pg_catalog;

CREATE TABLE merch_orders (
  id text PRIMARY KEY,
  access_token text NOT NULL UNIQUE,
  buyer_name text NOT NULL,
  buyer_email text NOT NULL,
  items jsonb NOT NULL CHECK (jsonb_typeof(items) = 'array'),
  total integer NOT NULL CHECK (total > 0),
  payment_status text NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'paid', 'expired', 'failed')),
  payment_qr_url text,
  midtrans_transaction_id text UNIQUE,
  pickup_code text UNIQUE CHECK (pickup_code ~ '^[A-Z2-9]{8}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  ready_at timestamptz,
  collected_at timestamptz,
  receipt_sent_at timestamptz,
  receipt_claimed_at timestamptz,
  CHECK ((payment_status = 'paid') = (paid_at IS NOT NULL)),
  CHECK ((paid_at IS NULL) = (pickup_code IS NULL)),
  CHECK (ready_at IS NULL OR paid_at IS NOT NULL),
  CHECK (collected_at IS NULL OR paid_at IS NOT NULL)
);

CREATE INDEX merch_orders_recent_idx ON merch_orders (created_at DESC);
ALTER TABLE merch_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE merch_orders FROM PUBLIC;

COMMIT;
