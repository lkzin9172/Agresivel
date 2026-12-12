import test from 'node:test';
import assert from 'node:assert/strict';
import {commands} from '../src/commands.js';
test('registra 22 comandos slash válidos e sem nomes duplicados',()=>{
 const json=commands.map(c=>c.toJSON());
 assert.equal(json.length,22);
 assert.equal(new Set(json.map(c=>c.name)).size,22);
 for(const c of json){assert.ok(c.name.length>=1&&c.name.length<=32);assert.ok(c.description.length>=1&&c.description.length<=100);}
 assert.ok(json.find(c=>c.name==='cancelar-pedido').options?.some(o=>o.name==='id'));
 assert.ok(json.find(c=>c.name==='anunciar').options?.some(o=>o.name==='mensagem'));
});
