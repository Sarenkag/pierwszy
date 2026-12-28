// nap063: test poprawki z audytu w app/www/vantify-import.js – fallback przeglądarkowy „Udostępnij zapis Zbadaj" zwalnia adres blob po pobraniu
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/vantify-import.js');

/* telefon bez pluginu ReportShare: udostępnienie idzie pobieraniem w przeglądarce (adres blob tworzony i zwalniany) */
function zaladuj(){
  const ADRESY={utworzone:[],zwolnione:[]},ANCHOR={href:'',download:'',clicked:false};
  ANCHOR.click=function(){this.clicked=true;};
  global.document={addEventListener:()=>{},createElement:()=>ANCHOR};
  global.URL=class{static createObjectURL(){const u='blob:oest-'+ADRESY.utworzone.length;ADRESY.utworzone.push(u);return u;}static revokeObjectURL(u){ADRESY.zwolnione.push(u);}};
  const w={OESTT:(pl,en)=>pl+'|'+en,OESTNarzedzia:{pad:n=>String(n).padStart(2,'0')},
    localStorage:{getItem:k=>k==='oest.vantify.zapis'?JSON.stringify({at:'2026-12-15T10:00:00.000Z',entries:[{id:'1'}]}):null,setItem:()=>{},removeItem:()=>{}}};
  w.document=global.document;
  global.window=w;
  delete require.cache[PLIK];
  require(PLIK);
  return {S:w.OESTVantifyImport,ANCHOR,ADRESY};
}

test('udostepnij bez pluginu: pobieranie w przeglądarce działa jak dotąd (kotwica z nazwą pliku, klik)',t=>{
  t.mock.timers.enable({apis:['setTimeout']});/* zegar zwolnienia adresu (10 s) nie trzyma procesu po teście */
  const {S,ANCHOR,ADRESY}=zaladuj();
  S.udostepnij();
  assert.equal(ADRESY.utworzone.length,1);
  assert.equal(ANCHOR.href,ADRESY.utworzone[0]);
  assert.match(ANCHOR.download,/^vantify-zbadaj-\d{8}\.json$/);
  assert.equal(ANCHOR.clicked,true);
});

test('udostepnij bez pluginu: adres blob zwolniony po kliknięciu, nie wycieka',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {S,ADRESY}=zaladuj();
  S.udostepnij();
  t.mock.timers.tick(10000);
  assert.deepEqual(ADRESY.zwolnione,ADRESY.utworzone);
});