// nap037: test poprawki z audytu w moduly/notatki/notatki.js – usuwanie notatki zabiera rekord przed nagraniami, awaria odczytu w okienku jest widoczna (nie unhandled rejection)
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const MODUL=require.resolve('../../moduly/notatki/notatki.js'),NARZEDZIA=require.resolve('../../moduly/narzedzia/narzedzia.js');
/* telefon: IndexedDB udaje się w pamięci. MAG = zawartość magazynów, KOLEJNOSC = operacje na nich, EMIT = to, co pokazało okienko. o.blad = magazyn, który się nie udaje */
function telefon(o){
  o=o||{};
  const MAG={notes:new Map(),audio:new Map()},KOLEJNOSC=[],EMIT=[];
  function magazyn(nazwa,m){return{
    delete:k=>{KOLEJNOSC.push(nazwa+':'+k);m.delete(k);},
    get:k=>m.get(k),
    getAll:()=>[].concat(Array.from(m.values())),
    index:()=>({getAll:s=>[].concat(Array.from(m.values())).filter(n=>n.scope===s)})
  };}
  const idb={open:()=>{const r={onsuccess:null,onerror:null,onupgradeneeded:null,onblocked:null,
    result:{transaction:nazwa=>{const t={oncomplete:null,onerror:null,onabort:null,error:null,objectStore:()=>magazyn(nazwa,MAG[nazwa])};
      setTimeout(()=>{if(o.blad===nazwa){t.error=Error('BRAK_MAGAZYNu');t.onerror();}else t.oncomplete();},0);return t;}}};
    setTimeout(()=>r.onsuccess(),0);return r;}};
  const w={indexedDB:idb,OESTT:(pl,en)=>pl+' / '+en,
    OESTCzesci:{sluchacze:dane=>({na:()=>{},emit:()=>EMIT.push(dane())}),okno:()=>new Promise(()=>{}),montuj:()=>{}}};
  delete require.cache[MODUL];delete require.cache[NARZEDZIA];global.window=w;
  require(NARZEDZIA);require(MODUL);
  return {N:w.OESTNotatki,MAG,KOLEJNOSC,EMIT};
}
const NOTATKA={id:'n1',scope:'s1',at:1,seq:1,audio:['a1'],pl:'szafa',en:'The cabinet',err:'',st:''};

test('usunięcie notatki: rekord znika, dopiero potem nagrania',async()=>{
  const {N,KOLEJNOSC}=telefon();
  await N.remove(NOTATKA);
  assert.deepEqual(KOLEJNOSC,['notes:n1','audio:a1']);
});

test('awaria usunięcia nagrań: notatka jest już usunięta, błąd wraca do wywołującego',async()=>{
  const {N,MAG}=telefon({blad:'audio'});
  MAG.notes.set('n1',NOTATKA);MAG.audio.set('a1',{});
  await assert.rejects(()=>N.remove(NOTATKA));
  assert.equal(MAG.notes.has('n1'),false);
});

test('okienko „Notatki”: awaria odczytu pokazuje człowiekowi komunikat, nie milczy',async()=>{
  const {N,EMIT}=telefon({blad:'notes'});
  N.open('s1',{});
  await new Promise(r=>setTimeout(r,20));
  assert.match(EMIT[EMIT.length-1].pusto,/Nie udało się odczytać notatek/);
});