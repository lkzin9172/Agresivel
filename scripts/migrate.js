import 'dotenv/config';
import {readdir,readFile} from 'node:fs/promises';
import {pool} from '../src/db.js';
if(!pool)throw Error('DATABASE_URL ausente.');
try{
 const dir=new URL('../migrations/',import.meta.url);
 const files=(await readdir(dir)).filter(x=>x.endsWith('.sql')).sort();
 await pool.query('CREATE TABLE IF NOT EXISTS schema_migrations(name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())');
 for(const file of files){const exists=await pool.query('SELECT 1 FROM schema_migrations WHERE name=$1',[file]);if(exists.rowCount)continue;const sql=await readFile(new URL(file,dir),'utf8');const c=await pool.connect();try{await c.query('BEGIN');await c.query(sql);await c.query('INSERT INTO schema_migrations(name) VALUES($1)',[file]);await c.query('COMMIT');console.log('Aplicada:',file);}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
}finally{await pool.end();}
