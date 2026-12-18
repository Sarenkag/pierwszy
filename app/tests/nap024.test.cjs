// nap024: test poprawki z audytu w app/www/reactive-store.js – zarchiwizowana zmiana nie blokuje dat, nieczytelny plik nie udaje skasowanego, scalanie bez jobIds nie rwie
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
globalThis.OESTNarzedzia=require('../../moduly/narzedzia/narzedzia.js');
const {createRepository,mergeStates,empty}=require('../www/reactive-store.js');

function repository(){let stan=empty(),n=0;const backend={async get(){return structuredClone(stan)},async update(o,fn){const out=fn(stan);return structuredClone(out)},async media(){return null}};return createRepository({owner:()=>'anna',clock:()=>'2026-12-15T08:00:00.000Z',id:()=>'id'+(++n),backend});}

test('po archiwizacji te same daty dostają nową zmianę, nie zarchiwizowaną',async()=>{
  const repo=repository();
  const sh=await repo.startShift('2026-12-01','2026-12-08');
  await repo.archive(sh.id,'tresc',[]);
  const drugi=await repo.startShift('2026-12-01','2026-12-08');
  assert.notEqual(drugi.id,sh.id);
  assert.equal(drugi.archived,false);
});

test('zakres nachodzący na zarchiwizowaną zmianę jest dozwolony',async()=>{
  const repo=repository();
  const sh=await repo.startShift('2026-12-01','2026-12-08');
  await repo.archive(sh.id,'tresc',[]);
  const trzeci=await repo.startShift('2026-12-05','2026-12-09');
  assert.equal(trzeci.archived,false);
});

test('rekord ze zid przy brakującym module zdjęć to błąd, nie null jak po skasowaniu',async()=>{
  const repo=createRepository({owner:()=>'anna',backend:{async media(){return {id:'m1',zid:'z1',kind:'photo'}}}});
  delete globalThis.OESTZdjecia;
  await assert.rejects(()=>repo.media('m1'),e=>e.message==='PHOTO_MODULE_MISSING');
});

test('nieczytelny plik to błąd, zniknięty z magazynu to null, czytelny przychodzi z blobem',async()=>{
  const repo=createRepository({owner:()=>'anna',backend:{async media(){return {id:'m1',zid:'z1',kind:'photo'}}}});
  globalThis.OESTZdjecia={blob:async()=>{throw Error('ODCZYT_ZDJEC')}};
  await assert.rejects(()=>repo.media('m1'),e=>e.message==='ODCZYT_ZDJEC');
  globalThis.OESTZdjecia={blob:async()=>null};
  assert.equal(await repo.media('m1'),null);
  globalThis.OESTZdjecia={blob:async()=>({type:'image/jpeg'})};
  const m=await repo.media('m1');
  assert.equal(m.id,'m1');assert.ok(m.blob);
});

test('scalanie zmiany bez pola jobIds nie rzuca i domyka id ze źródła',()=>{
  const t=empty();
  t.shifts.push({id:'a',start:'2026-12-01',end:'2026-12-08',archived:false});
  const src=empty();
  src.shifts.push({id:'b',start:'2026-12-04',end:'2026-12-10',archived:false,jobIds:['j1']});
  assert.equal(mergeStates(t,src),true);
  assert.deepEqual(t.shifts[0].jobIds,['j1']);
});