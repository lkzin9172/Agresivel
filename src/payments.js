import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { query } from './db.js';
const client=()=>{if(!process.env.MERCADOPAGO_ACCESS_TOKEN)throw new Error('MERCADOPAGO_ACCESS_TOKEN não configurado.');return new MercadoPagoConfig({accessToken:process.env.MERCADOPAGO_ACCESS_TOKEN});};
const webhookUrl=()=>{if(!process.env.PUBLIC_BASE_URL||!/^https:\/\//.test(process.env.PUBLIC_BASE_URL))throw new Error('Configure PUBLIC_BASE_URL com HTTPS público para receber confirmação.');return process.env.PUBLIC_BASE_URL.replace(/\/$/,'')+'/webhooks/mercadopago';};
export async function createPix(order,email){
 if(!/^\S+@\S+\.\S+$/.test(String(email||'')))throw new Error('Informe um email válido para o pagamento.');
 const body={transaction_amount:Number(order.amount_cents)/100,description:'Pedido Discord #'+order.id,payment_method_id:'pix',external_reference:String(order.id),payer:{email},notification_url:webhookUrl()};
 const result=await new Payment(client()).create({body});
 const tx=result.point_of_interaction?.transaction_data;
 if(!tx?.qr_code)throw new Error('Mercado Pago não retornou QR Code PIX.');
 await query('UPDATE orders SET provider_payment_id=$2,buyer_email=$3,payment_payload=$4 WHERE id=$1',[order.id,String(result.id),email,JSON.stringify({qr_code:tx.qr_code,qr_code_base64:tx.qr_code_base64,ticket_url:tx.ticket_url})]);
 return {id:result.id,qrCode:tx.qr_code,qrBase64:tx.qr_code_base64,ticketUrl:tx.ticket_url};
}
export async function createCardCheckout(order){
 const body={items:[{id:String(order.id),title:'Pedido Discord #'+order.id,quantity:1,unit_price:Number(order.amount_cents)/100,currency_id:'BRL'}],external_reference:String(order.id),notification_url:webhookUrl(),payer:order.buyer_email?{email:order.buyer_email}:undefined};
 const result=await new Preference(client()).create({body});
 if(!result.init_point)throw new Error('Mercado Pago não retornou link de checkout.');
 await query('UPDATE orders SET payment_payload=$2 WHERE id=$1',[order.id,JSON.stringify({checkout_url:result.init_point,preference_id:result.id})]);
 return result.init_point;
}
export async function fetchPayment(id){return new Payment(client()).get({id});}
