// nap058: test poprawki z audytu w app/www/reactive-report.js – nieudana kompresja zdjęcia przerywa raport kodem błędu, a ImageBitmap zamyka się na każdej gałęzi
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const R=require('../www/reactive-report.js');

/* moduły czytane z globalThis, jak w przeglądarce: wzory, zdjęcia i Word */
let wkladki=[];
function srodowisko(bmp,plotno){
  wkladki=[];
  globalThis.OESTWzory={wczytaj:async()=>{},bajty:async()=>new Uint8Array([1])};
  globalThis.OESTZdjecia={wczytaj:async()=>bmp,plotno:()=>plotno};
  globalThis.OESTWord={wypelnij:(wzór,pola,zdjęcia)=>{wkladki=zdjęcia;return {wzór,pola};}};
}
const obraz=()=>({width:3000,height:2000,zamkniete:0,close(){this.zamkniete++;}});
const zdjecie=(typ)=>({blob:{type:typ,arrayBuffer:async()=>new Uint8Array([2])},phase:'przed'});

test('build: nieudana kompresja zdjęcia przerywa raport kodem IMAGE_COMPRESSION, nie błędem odczytu nulla',async()=>{
  const bmp=obraz();
  srodowisko(bmp,{toBlob:(cb)=>cb(null),width:1600,height:1067});
  await assert.rejects(()=>R.build({details:'',author:'A'},[zdjecie('image/png')]),(e)=>e.message==='IMAGE_COMPRESSION');
});

test('build: bitmap zamyka się także po udanej kompresji, nie tylko przy zdjęciu bez kompresji',async()=>{
  const bmp=obraz();
  srodowisko(bmp,{toBlob:(cb)=>cb({arrayBuffer:async()=>new Uint8Array([9])}),width:1600,height:1067});
  const r=await R.build({details:'',author:'A'},[zdjecie('image/png')]);
  assert.equal(bmp.zamkniete,1);
  assert.deepEqual(Array.from(wkladki[0].bytes),[9]);
});

test('build: zdjęcie bez kompresji nadal trafia do raportu i bitmapa zostaje zamknięta',async()=>{
  const bmp={width:1200,height:900,zamkniete:0,close(){this.zamkniete++;}};
  srodowisko(bmp,{toBlob:()=>{throw Error('nie powinno być wołane');},width:1200,height:900});
  const r=await R.build({details:'',author:'A'},[zdjecie('image/jpeg')]);
  assert.equal(bmp.zamkniete,1);
  assert.equal(r.pdf,null);
});
