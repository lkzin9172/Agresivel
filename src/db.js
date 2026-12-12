import pg from 'pg';
const { Pool } = pg;
export const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'false' ? false : (process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined),
  max: 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000
}) : null;
export async function query(sql, params = []) {
  if (!pool) throw new Error('DATABASE_URL não configurada.');
  return pool.query(sql, params);
}
export async function transaction(fn) {
  if (!pool) throw new Error('DATABASE_URL não configurada.');
  const client = await pool.connect();
  try { await client.query('BEGIN'); const result = await fn(client); await client.query('COMMIT'); return result; }
  catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
