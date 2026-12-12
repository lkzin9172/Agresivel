import { MercadoPagoConfig, Payment, Preference } from 'mercadopago';
import { query } from './db.js';
const client=()=>{if(!process.env.MERCADOPAGO_ACCESS_TOKEN)throw new Error('MERCADOPAGO_ACCESS_TOKEN não configurado.');return new MercadoPagoConfig({accessToken:process.env.MERCADOPAGO_ACCESS_TOKEN});};
export async function createPix(order){
 const email=process.env.PAYMENT_PAYER_EMAIL;
 if(!email)throw new Error('Configure PAYMENT_PAYER_EMAIL com um email válido do pagador.');
 const result=await new Payment(client()).create({body:{transaction_amount:Number(order.amount_cents)/100,description:'Pedido Discord #'+order.id,payment_method_id:'pix',external_reference:String(order.id),payer:{email}}});
 const tx=result.point_of_interaction?.transaction_data;
 if(!tx?.qr_code)throw new Error('Mercado Pago não retornou QR Code PIX.');
 await query('UPDATE orders SET provider_payment_id=$2,payment_payload=$3 WHERE id=$1',[order.id,String(result.id),JSON.stringify({qr_code:tx.qr_code,qr_code_base64:tx.qr_code_base64,ticket_url:tx.ticket_url})]);
 return {id:result.id,qrCode:tx.qr_code,qrBase64:tx.qr_code_base64,ticketUrl:tx.ticket_url};
}
export async function createCardCheckout(order){
 const body={items:[{id:String(order.id),title:'Pedido Discord #'+order.id,quantity:1,unit_price:Number(order.amount_cents)/100,currency_id:'BRL'}],external_reference:String(order.id),notification_url:process.env.PUBLIC_BASE_URL?process.env.PUBLIC_BASE_URL.replace(/\/$/,'')+'/webhooks/mercadopago':undefined};
 const result=await new Preference(client()).create({body});
 if(!result.init_point)throw new Error('Mercado Pago não retornou link de checkout.');
 await query('UPDATE orders SET payment_payload=$2 WHERE id=$1',[order.id,JSON.stringify({checkout_url:result.init_point,preference_id:result.id})]);
 return result.init_point;
}
export async function fetchPayment(id){return new Payment(client()).get({id});}
