import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKey,hashKey,safeEqual} from '../src/security.js';
test('gera keys criptograficamente aleatórias no formato de 8 grupos',()=>{const a=generateKey(),b=generateKey();assert.match(a,/^[A-F0-9]{4}(-[A-F0-9]{4}){7}$/);assert.notEqual(a,b);});
test('hash normaliza hífens e caixa',()=>assert.equal(hashKey('abcd-1234'),hashKey('ABCD1234')));
test('comparação segura retorna igualdade correta',()=>{assert.equal(safeEqual('abc','abc'),true);assert.equal(safeEqual('abc','abd'),false);});
