import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { pool } from '../src/db.js';
if (!pool) throw new Error('DATABASE_URL nao configurada.');
const sql = await readFile(new URL('../migrations/001_initial.sql', import.meta.url), 'utf8');
await pool.query(sql);
console.log('Migracao concluida.');
await pool.end();
