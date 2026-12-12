import {transaction} from './db.js';
export async function releaseExpiredOrders(){
 return transaction(async c=>{
  const r=await c.query("SELECT id,variant_id FROM orders WHERE status='pending' AND expires_at IS NOT NULL AND expires_at<NOW() ORDER BY expires_at LIMIT 100 FOR UPDATE SKIP LOCKED");
  for(const o of r.rows){await c.query("UPDATE orders SET status='expired' WHERE id=$1",[o.id]);if(o.variant_id)await c.query('UPDATE product_variants SET stock=stock+1 WHERE id=$1',[o.variant_id]);}
  return r.rowCount;
 });
}
