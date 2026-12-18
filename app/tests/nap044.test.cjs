// nap044: test poprawek z audytu w app/www/keys-store.js – scalenie nie bierze samego hashu zdjęcia za tożsamość klucza, a zły JSON przy imporcie kończy się kodem KEY_IMPORT_FORMAT
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const K=require('../www/keys-store.js');
const N=require('../../moduly/narzedzia/narzedzia.js');
async function zdjecie(){const bytes=new Uint8Array([1,2,3,4]),blob=new Blob([bytes],{type:'image/jpeg'});return {id:'z1',blob,hash:await N.sha256(blob),b64:N.bytesToB64(bytes),preview:'data:image/jpeg;base64,AQID'};}
const wEksporcie=p=>({id:p.id,hash:p.hash,type:'image/jpeg',base64:p.b64,preview:p.preview});
async function klucz(id,zdjecie,drzwi){return {id,label:'Klucz '+id,number:'',kind:'other',photos:[zdjecie],doors:[{...drzwi,photos:[zdjecie]}]};}
function repozytorium(){let stan={records:[],trials:[]};const backend={async read(){return structuredClone(stan)},async update(o,fn){return structuredClone(fn(stan))}};return K.createRepository({backend,owner:()=>'anna'});}
test('merge: dwa różne klucze z tym samym zdjęciem nie wgrywają się w jeden',async()=>{
  const zdj=await zdjecie();
  const wynik=K.merge([await klucz('k-1',zdj,{id:'d-1',name:'Drzwi A',building:'Tower A',floor:'Piętro 0'})],[await klucz('k-2',zdj,{id:'d-2',name:'Drzwi B',building:'Tower B',floor:'Piętro 1'})]);
  assert.equal(wynik.records.length,2,'drugi klucz zostaje osobnym kluczem');
  assert.equal(wynik.added,1,'dodanie drugiego klucza jest raportowane');
  assert.equal(wynik.records[0].doors.length,1,'drzwi drugiego klucza nie trafiają do pierwszego');
});
test('merge: klucz o tym samym zdjęciu i zgodnych drzwiach nadal scala się z istniejącym',async()=>{
  const zdj=await zdjecie(),drzwi={id:'d-1',name:'Drzwi A',building:'Tower A',floor:'Piętro 0'};
  const wynik=K.merge([await klucz('k-1',zdj,drzwi)],[await klucz('k-9',zdj,{...drzwi,id:'d-1b'})]);
  assert.equal(wynik.records.length,1,'zgodne drzwi i zdjęcie to ten sam klucz');
  assert.equal(wynik.added,0);
});
test('importJSON: zły JSON kończy się kodem KEY_IMPORT_FORMAT, a stan zostaje nietknięty',async()=>{
  const r=repozytorium();
  const blad=await r.importJSON('{"schema":').then(()=>null,e=>e);
  assert.ok(blad,'zły JSON odrzuca promise zamiast rzucić synchronicznie');
  assert.equal(blad.message,'KEY_IMPORT_FORMAT','surowy SyntaxError zamienia się w kod importu');
  assert.equal((await r.all()).length,0,'stan po błędnym imporcie jest nietknięty');
});
test('importJSON: poprawny eksport nadal wchodzi do bazy',async()=>{
  const r=repozytorium(),p=await zdjecie();
  const json=JSON.stringify({schema:'oest.keys',version:1,owner:'anna',exportedAt:'2026-12-15T00:00:00.000Z',records:[{id:'k-1',label:'Klucz 1',number:'1',kind:'other',photos:[wEksporcie(p)],doors:[{id:'d-1',name:'Drzwi A',building:'Tower A',floor:'Piętro 0',photos:[wEksporcie(p)]}]}]});
  const wynik=await r.importJSON(json);
  assert.equal(wynik.added,1);
  assert.equal((await r.all()).length,1);
});
