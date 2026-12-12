import { query, transaction } from './db.js';
import { hashKey, generateKey } from './security.js';
export async function hasActiveLicense(userId) {
 const r=await query('SELECT 1 FROM licenses WHERE discord_user_id=$1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>NOW())',[userId]); return r.rowCount>0;
}
export async function redeemKey(userId,key) {
 return transaction(async c=>{
  const f=await c.query("SELECT * FROM license_keys WHERE key_hash=$1 AND status='available' FOR UPDATE",[hashKey(key)]);
  if(!f.rowCount) throw new Error('KEY_INVALIDA_OU_INDISPONIVEL');
  const a=await c.query('SELECT 1 FROM licenses WHERE discord_user_id=$1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>NOW())',[userId]);
  if(a.rowCount) throw new Error('USUARIO_JA_POSSUI_LICENCA');
  const row=f.rows[0], expiresAt=Number(row.duration_seconds)<0?null:new Date(Date.now()+Number(row.duration_seconds)*1000);
  await c.query("UPDATE license_keys SET status='redeemed',redeemed_by=$1,redeemed_at=NOW(),expires_at=$2 WHERE id=$3",[userId,expiresAt,row.id]);
  await c.query('INSERT INTO licenses(discord_user_id,key_id,expires_at) VALUES($1,$2,$3) ON CONFLICT(discord_user_id) DO UPDATE SET key_id=EXCLUDED.key_id,activated_at=NOW(),expires_at=EXCLUDED.expires_at,revoked_at=NULL',[userId,row.id,expiresAt]);
  await c.query('INSERT INTO audit_logs(actor_id,action,details) VALUES($1,$2,$3)',[userId,'license.redeem',JSON.stringify({keyId:row.id})]);
  return {expiresAt};
 });
}
export async function createKeys(ownerId,durationSeconds,amount=1) {
 if(!Number.isInteger(amount)||amount<1||amount>25||(!Number.isInteger(durationSeconds))) throw new Error('Parâmetros de KEY inválidos.');
 const out=[];
 await transaction(async c=>{for(let i=0;i<amount;i++){const key=generateKey();await c.query('INSERT INTO license_keys(key_hash,duration_seconds,created_by) VALUES($1,$2,$3)',[hashKey(key),durationSeconds,ownerId]);out.push(key);}});
 return out;
}
export async function licenseStats(){
 const r=await query(`SELECT
  count(*) FILTER(WHERE status='available')::int available,
  count(*) FILTER(WHERE status='redeemed')::int redeemed,
  count(*) FILTER(WHERE status='disabled')::int disabled,
  (SELECT count(*)::int FROM licenses WHERE revoked_at IS NULL AND (expires_at IS NULL OR expires_at>NOW())) active
 FROM license_keys`);
 return r.rows[0];
}
export async function revokeLicense(userId,actorId){
 await transaction(async c=>{await c.query('UPDATE licenses SET revoked_at=NOW() WHERE discord_user_id=$1 AND revoked_at IS NULL',[userId]);await c.query("UPDATE license_keys SET status='disabled' WHERE redeemed_by=$1 AND status='redeemed'",[userId]);await c.query('INSERT INTO audit_logs(actor_id,action,details) VALUES($1,$2,$3)',[actorId,'license.revoke',JSON.stringify({userId})]);});
}
