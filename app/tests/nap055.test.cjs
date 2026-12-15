// nap055: test poprawek z audytu w app/www/reactive-core.js – days nie zwraca NaN przy uszkodzonej dacie, report pisze piętro liczbowe jako „Level 5" jak kreator i Vantify
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
global.window={};
const C=require('../www/reactive-core.js');

test('days: uszkodzona data nie daje NaN – liczy się jako 0, poprawna data bez zmian',()=>{
  assert.equal(C.days('uszkodzona-data'),0);
  assert.equal(C.days('2026-12-01','2026-12-11'),10);
});

test('report: piętro liczbowe w formacie „Level 5" jak kreator i Vantify, LG/UG bez przedrostka',()=>{
  const profile={first:'A',last:'B'},date=new Date('2026-12-15');
  assert.equal(C.report({title:'t',building:'Tower A',level:'5',status:'open'},profile,date).building,'Tower A, Level 5');
  assert.equal(C.report({title:'t',building:'Tower A',level:'LG',status:'open'},profile,date).building,'Tower A, LG');
});