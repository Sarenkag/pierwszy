// nap054: test poprawki z audytu w app/www/questions-proposals.js – suggestedFor wskazuje dokładne zadania z katalogu PPM, a nie swobodny tekst o innej nazwie
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
global.window={};
global.localStorage={getItem:()=>null,setItem:()=>{}};
require('../www/ppm.js');
require('../www/questions-proposals.js');
const Zadania=window.OEST_PPM.tasks;
const Propozycje=window.OESTQuestionProposals.items;
const wKatalogu=w=>Zadania.some(t=>t.id===w||t.fam===w);
const sekcja=n=>Propozycje.filter(p=>p.section===n);

test('suggestedFor: każda wartość to dokładne id zadania albo nazwa karty z katalogu PPM',()=>{
  assert.ok(Propozycje.length>0);
  for(const p of Propozycje)for(const w of p.suggestedFor)assert.ok(wKatalogu(w),p.section+': '+w);
});

test('suggestedFor: podwójna nazwa Air Handling Units rozstrzygnięta – 6M obie inspekcje, 12M tylko tę z 12M',()=>{
  for(const p of sekcja('Air handling units – 6M'))assert.deepEqual(p.suggestedFor,['ahu','s-ahu']);
  for(const p of sekcja('Air handling units – 12M'))assert.deepEqual(p.suggestedFor,['ahu']);
  assert.deepEqual(Zadania.find(t=>t.id==='ahu').freq,['6M','12M']);
  assert.deepEqual(Zadania.find(t=>t.id==='s-ahu').freq,['6M']);
});