// nap023: test poprawki z audytu w app/www/ppm.js – zapis etapu i terminu, którego telefon nie przyjął, jest błędem, nie cichą stratą
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const Bledy=require('../../moduly/bledy/bledy.js');
const adaptery={};
let telefon={},odmowa=false;
global.window={OESTSynchronizacja:{zarejestruj:(n,a)=>{adaptery[n]=a;},zmiana:()=>{}},dispatchEvent:()=>{}};
global.localStorage={getItem:k=>(k in telefon?telefon[k]:null),setItem:(k,v)=>{if(odmowa)throw Error('QuotaExceededError');telefon[k]=String(v);}};
require('../www/ppm.js');
const P=window.OEST_PPM;
const etap=id=>(JSON.parse(telefon['oest.ppm.stage']||'{}'))[id];

test('wysłanie raportu zapisuje etap Wysłana, gdy telefon przyjmuje zapis',()=>{
  telefon={'oest.ppm.stage':JSON.stringify({'EFA-INS-001':{s:'queued',period:'2026-12-01',day:'2026-12-01'}})};
  odmowa=false;
  P.markSent('EFA-INS-001');
  assert.equal(etap('EFA-INS-001').s,'sent');
});

test('odmowa zapisu etapu nie jest połykana: markSent przerywa błędem zapisu, istniejący etap zostaje',()=>{
  telefon={'oest.ppm.stage':JSON.stringify({'EFA-INS-001':{s:'queued',period:'2026-12-01',day:'2026-12-01'}})};
  odmowa=true;
  assert.throws(()=>P.markSent('EFA-INS-001'),e=>e instanceof Error&&e.message==='STORAGE_WRITE');
  assert.equal(etap('EFA-INS-001').s,'queued');
});

test('błąd zapisu dochodzi do człowieka po polsku i po angielsku',()=>{
  const blad=Error('STORAGE_WRITE');
  assert.match(Bledy.text(blad,'pl'),/NIE zostały zapisane/);
  assert.match(Bledy.text(blad,'en'),/NOT saved/);
});

test('zapis synchronizowany terminów i etapów: odmowa zapisu telefonu to błąd zapisu, nie pominięte rekordy',()=>{
  telefon={};odmowa=false;
  adaptery.ppm.zapis({'due|EFA-INS-002':'2027-01-05'});
  assert.equal(JSON.parse(telefon['oest.ppm.due'])['EFA-INS-002'],'2027-01-05');
  odmowa=true;
  assert.throws(()=>adaptery.ppm.zapis({'due|EFA-INS-003':'2027-01-06'}),e=>e instanceof Error&&e.message==='STORAGE_WRITE');
  assert.equal(JSON.parse(telefon['oest.ppm.due'])['EFA-INS-003'],undefined);
});
