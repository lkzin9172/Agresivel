import express from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { fetchPayment } from './payments.js';
import { markOrderPaid,getOrder } from './store.js';
export function startWebhookServer(client){
 const app=express();app.use(express.json());
 app.get('/health',(req,res)=>res.json({ok:true,service:'discord-sales-bot'}));
 app.post('/webhooks/mercadopago',async(req,res)=>{
  try{
   const secret=process.env.MERCADOPAGO_WEBHOOK_SECRET;
   if(!secret)return res.status(503).json({error:'Webhook secret not configured'});
   const sig=req.get('x-signature')||'', requestId=req.get('x-request-id')||'', dataId=String(req.query['data.id']||req.body?.data?.id||'');
   const ts=sig.match(/(?:^|,)ts=([^,]+)/)?.[1],v1=sig.match(/(?:^|,)v1=([^,]+)/)?.[1];
   if(!ts||!v1||!dataId)return res.status(400).json({error:'Invalid signature headers'});
   const manifest=`id:${dataId};request-id:${requestId};ts:${ts};`;
   const expected=createHmac('sha256',secret).update(manifest).digest('hex');
   const a=Buffer.from(expected),b=Buffer.from(v1);if(a.length!==b.length||!timingSafeEqual(a,b))return res.status(401).json({error:'Invalid signature'});
   const payment=await fetchPayment(dataId);
   if(payment.status==='approved'&&payment.external_reference){
    const order=await getOrder(Number(payment.external_reference));
    if(order&&Number(payment.transaction_amount)*100===Number(order.amount_cents)){
     const updated=await markOrderPaid(order.id,payment.id);
     if(updated){const guild=await client.guilds.fetch(order.guild_id).catch(()=>null);const user=await client.users.fetch(order.buyer_id).catch(()=>null);if(user){await user.send('Pagamento confirmado! Pedido #'+order.id+' — '+(order.product_name||'produto')+'. Entrega: '+(order.delivery_content||'Entre em contato com o suporte.')).catch(()=>{});}if(guild)console.log('Pedido pago',order.id);}
    }
   }
   return res.sendStatus(200);
  }catch(e){console.error('Webhook Mercado Pago:',e);return res.sendStatus(500);}
 });
 const port=Number(process.env.PORT||3000);return app.listen(port,()=>console.log('Webhook/health ativo na porta '+port));
}
