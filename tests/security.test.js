import test from 'node:test';import assert from 'node:assert/strict';import {generateKey,hashKey,normalizeKey} from '../src/security.js';
test('chaves são aleatórias e têm 32 caracteres alfanuméricos',()=>{const a=generateKey(),b=generateKey();assert.equal(normalizeKey(a).length,32);assert.notEqual(a,b)});
test('hash ignora hífens de formatação',()=>{const k=generateKey();assert.equal(hashKey(k),hashKey(k.replaceAll('-','')))});
