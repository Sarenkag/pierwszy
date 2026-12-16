// nap074: poprawka z audytu w moduly/eksport-vantify/eksport-vantify.js – dwie karty o tej samej nazwie po norm() nie kolidują: matcher oddaje null (zlecenie widoczne w missing planu), nie ostatnią kartę
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../../moduly/eksport-vantify/eksport-vantify.js');

test('dwie karty o tej samej nazwie po norm(): matcher oddaje null, nie ostatnią kartę',()=>{
  const m=E.matcher([['k1','Pavillion Roof 1'],['k2','P R1']]);
  assert.strictEqual(m('P R1'),null);
  assert.strictEqual(m('P R1 '),null);
});

test('jedna karta o danej nazwie: dopasowanie jak dotąd',()=>{
  const m=E.matcher([['k1','Pavillion Roof 1'],['k2','Tower B R2']]);
  assert.strictEqual(m('P R1'),'k1');
  assert.strictEqual(m('TB R2'),'k2');
});

test('zlecenie nierozstrzygnięte: brak karty i nazwa w missing planu',()=>{
  const rows=[{id:'7',jobType:'Planned',task:'P R1',completeBy:'2026-12-20',frequency:'Monthly',createdAt:'2026-12-15'}];
  const p=E.plan(rows,{match:E.matcher([['k1','Pavillion Roof 1'],['k2','P R1']])});
  assert.deepStrictEqual(p.jobs,{});
  assert.deepStrictEqual(p.missing,['P R1']);
});