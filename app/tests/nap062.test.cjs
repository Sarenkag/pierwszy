// nap062: test poprawki z audytu w app/www/start-ui.js – logowanie Google wołane z mode "online" i zwalniane limitem 90 s zamiast czekać bez końca
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/start-ui.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w.OESTStart;};
/* ekran start: social udaje Capacita; wisi = okno logowania nigdy nie odpowiada */
function ekran(o){
  o=o||{};
  const LOGOWANIA=[],KONTO=[],WYSZLO=[];
  const social={
    initialize:async()=>{},
    login:(p)=>{LOGOWANIA.push(p);return o.wisi?new Promise(()=>{}):Promise.resolve({result:{profile:{id:'1',email:'a@b.c',name:'A'}}});}
  };
  const w={dispatchEvent:()=>{},OESTT:(pl,en)=>pl+'|'+en,OESTKonto:{set:(k)=>KONTO.push(k)}};
  const S=zaladuj(w);
  S.init({conf:{googleWebClientId:'klient'},native:true,social:social,seed:()=>WYSZLO.push('seed'),wejdz:()=>WYSZLO.push('wejdz')});
  return {S,LOGOWANIA,KONTO,WYSZLO};
}

test('logowanie Google: login dostaje mode "online" i te same zakresy, konto zapisane i wejście jak dotąd',async()=>{
  const {S,LOGOWANIA,KONTO,WYSZLO}=ekran();
  await S.google();
  assert.equal(LOGOWANIA.length,1);
  assert.equal(LOGOWANIA[0].provider,'google');
  assert.equal(LOGOWANIA[0].options.mode,'online');
  assert.deepEqual(LOGOWANIA[0].options.scopes,['email','profile']);
  assert.equal(KONTO.length,1);
  assert.deepEqual(WYSZLO,['seed','wejdz']);
});

test('logowanie wisi: po 90 s limit zwalnia ekran błędem po polsku i po angielsku, wejście bez logowania dostępne',async(t)=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {S}=ekran({wisi:true});
  const p=S.google();
  t.mock.timers.tick(90000);
  await p;
  assert.equal(S.dane().blad,'Przekroczono czas oczekiwania na logowanie Google.|Google sign-in timed out.');
  assert.equal(S.dane().pomin,true);
});

test('logowanie zakończone przed limitem: timer limitu gasnięty, ekran bez błędu',async(t)=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {S}=ekran();
  await S.google();
  t.mock.timers.tick(90000);
  assert.equal(S.dane().blad,'');
});