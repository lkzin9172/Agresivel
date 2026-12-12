import { query } from './db.js';
import { hashKey } from './security.js';
export async function hasActiveLicense(userId) {
  const { rows } = await query(
    'SELECT 1 FROM licenses WHERE discord_user_id=$1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > NOW())',
    [userId]
  );
  return rows.length > 0;
}
export async function redeemKey(userId, key) {
  const client = await (await import('./db.js')).pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT * FROM license_keys WHERE key_hash=$1 AND status=$2 FOR UPDATE', [hashKey(key), 'available']);
    if (!found.rowCount) throw new Error('KEY_INVALIDA_OU_INDISPONIVEL');
    const row = found.rows[0];
    const existing = await client.query('SELECT 1 FROM licenses WHERE discord_user_id=$1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>NOW())', [userId]);
    if (existing.rowCount) throw new Error('USUARIO_JA_POSSUI_LICENCA');
    const expiresAt = row.duration_seconds < 0 ? null : new Date(Date.now() + Number(row.duration_seconds) * 1000);
    await client.query('UPDATE license_keys SET status=$1, redeemed_by=$2, redeemed_at=NOW(), expires_at=$3 WHERE id=$4', ['redeemed', userId, expiresAt, row.id]);
    await client.query('INSERT INTO licenses(discord_user_id,key_id,expires_at) VALUES($1,$2,$3) ON CONFLICT(discord_user_id) DO UPDATE SET key_id=EXCLUDED.key_id, activated_at=NOW(), expires_at=EXCLUDED.expires_at, revoked_at=NULL', [userId, row.id, expiresAt]);
    await client.query('COMMIT');
    return { expiresAt };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
export async function createKeys(ownerId, durationSeconds, amount = 1) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 25) throw new Error('Quantidade deve ser de 1 a 25.');
  const { generateKey } = await import('./security.js');
  const keys = [];
  for (let i=0; i<amount; i++) {
    const key = generateKey();
    await query('INSERT INTO license_keys(key_hash,duration_seconds,created_by) VALUES($1,$2,$3)', [hashKey(key), durationSeconds, ownerId]);
    keys.push(key);
  }
  return keys;
}
