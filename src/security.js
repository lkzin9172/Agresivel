import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
export const hashKey = value => createHash('sha256').update(String(value).trim().toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex');
export function generateKey() { return randomBytes(16).toString('hex').toUpperCase().match(/.{1,4}/g).join('-'); }
export function safeEqual(a,b) { const x=Buffer.from(String(a)); const y=Buffer.from(String(b)); return x.length===y.length && timingSafeEqual(x,y); }
export const isOwner = id => Boolean(process.env.OWNER_DISCORD_ID) && String(id) === String(process.env.OWNER_DISCORD_ID);
