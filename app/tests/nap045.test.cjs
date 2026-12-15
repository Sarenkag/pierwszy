// nap045: test spójności adnotacji z kodem w app/www/reactive-kreator.js – FIXED zawiera 17 kluczy kodujących dokładnie 13 zatwierdzonych unikalnych zdań, a 4 duble par czasowników dzierżą ten sam tekst
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const K=require('../www/reactive-kreator.js');

test('FIXED: 17 kluczy zapisuje dokładnie 13 unikalnych zatwierdzonych zdań',()=>{
  const teksty=Object.values(K.FIXED);
  assert.equal(Object.keys(K.FIXED).length,17,'FIXED ma 17 kluczy (TYP:pozycja)');
  assert.equal(new Set(teksty).size,13,'17 kluczy koduje dokładnie 13 unikalnych zdań zgłoszonych do zatwierdzenia');
});
test('FIXED: para dubli dzierży ten sam tekst co klucz macierzysty',()=>{
  assert.equal(K.FIXED['INSTALL:wall cabinet'],K.FIXED['INSTALL:wall box'],'wall box i wall cabinet mają ten sam tekst');
  assert.equal(K.FIXED['REPAIR:maglock'],K.FIXED['ADJUST:maglock'],'maglock: REPAIR i ADJUST dzierżą ten sam tekst');
  assert.equal(K.FIXED['ADJUST:self-closing door'],K.FIXED['ADJUST:closer'],'closer i self-closing door mają ten sam tekst');
  assert.equal(K.FIXED['TRANSPORT:heavy item'],K.FIXED['MOVE:heavy item'],'heavy item: MOVE i TRANSPORT dzierżą ten sam tekst');
  for(const k of ['INSTALL:wall box','ADJUST:maglock','REPAIR:maglock','ADJUST:closer','MOVE:heavy item','TRANSPORT:heavy item'])assert.ok(K.FIXED[k],'klucz '+k+' nadal istnieje');
});