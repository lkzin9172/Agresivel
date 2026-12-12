CREATE TABLE IF NOT EXISTS support_tickets (
 id BIGSERIAL PRIMARY KEY,
 guild_id TEXT NOT NULL,
 channel_id TEXT NOT NULL UNIQUE,
 user_id TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 closed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_tickets_guild_status ON support_tickets(guild_id,status);
