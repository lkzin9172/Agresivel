import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
export const hashKey = value => createHash('sha256').update(String(value).trim().toUpperCase()).digest('hex');
export function generateKey() {
  const raw = randomBytes(16).toString('hex').toUpperCase();
  return raw.match(/.{1,4}/g).join('-');
}
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
