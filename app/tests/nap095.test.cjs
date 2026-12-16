// nap095: app/www/vantify-akcje.js – run bez numeru strony nie wysyła zapytania na ukryty numer 6324 (jawny błąd zamiast cichego domyślnego site)
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const AKCJE=require.resolve('../www/vantify-akcje.js');
const {run}=require(AKCJE);

function httpFake(adresy){
  return function(m,u){ adresy.push(String(u).split('?')[0]); return Promise.resolve({code:200,text:'{}'}); };
}

test('run bez numeru strony: jawny błąd, zero zapytań na ukryty numer',async()=>{
  const adresy=[];
  const wynik=await run({op:'status',ids:[7]},{},httpFake(adresy));
  assert.equal(wynik.status,'error');
  assert.equal(wynik.code,'site');
  assert.equal(adresy.length,0);
});

test('run z numerem strony: zapytania idą na numer od wołacza',async()=>{
  const adresy=[];
  const wynik=await run({op:'status',ids:[7],site:4242},{},httpFake(adresy));
  assert.equal(wynik.status,'ok');
  assert.deepEqual(adresy,['/sites/4242/jobs/7']);
});