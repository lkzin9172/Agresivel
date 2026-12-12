import pg from 'pg';
const { Pool } = pg;
export const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined })
  : null;
export async function query(text, params = []) {
  if (!pool) throw new Error('DATABASE_URL nao configurada.');
  return pool.query(text, params);
}
