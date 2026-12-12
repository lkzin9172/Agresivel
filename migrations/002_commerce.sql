ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS delivery_content TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_payload JSONB;
CREATE INDEX IF NOT EXISTS idx_orders_guild_buyer ON orders(guild_id,buyer_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status_expiry ON orders(status,expires_at);
CREATE TABLE IF NOT EXISTS payment_events (
 id BIGSERIAL PRIMARY KEY,
 provider TEXT NOT NULL,
 provider_event_id TEXT NOT NULL UNIQUE,
 payload JSONB NOT NULL,
 processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
