// nap026: test poprawki z audytu w app/www/reactive.js – brak modułu zdjęć to widoczny błąd, nie wywrotka w dodawaniu zdjęcia
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/reactive.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w.OESTReactiveUI;};
/* telefon: szkic bez zdjęć, kolejka zapisów liczy zapisy szkicu, okienka łapią komunikaty */
function telefon(){
  const zapisy=[],napisy=[],repo={
    get:async()=>({jobs:[],reactiveDrafts:{d1:{draftId:'d1',title:'',beforeMediaIds:[],afterMediaIds:[],audioMediaIds:[]}}}),
    adoptLocal:async()=>{},saveReactiveDraft:async s=>{zapisy.push(s);},media:async()=>null,
    deleteReactiveDraft:async()=>{},releasePhotos:async()=>{}};
  const w={addEventListener:()=>{},dispatchEvent:()=>{},OESTT:(pl)=>pl,OESTOkna:{toast:t=>napisy.push(t)},
    OESTNarzedzia:{poKolei:()=>fn=>Promise.resolve().then(fn)},OESTVoice:{create:()=>({busy:false,transcribe:async()=>({text:''}),base64:async()=>'',holdButton:()=>{}})},
    OESTHandover:{repository:repo},OESTSettings:{get:()=>({owner:'',profile:{}})},OESTEkrany:{rodzicDanych:()=>{},trasa:()=>''}};
  return {w,zapisy,napisy};
}
async function karta(){const t=telefon();const UI=zaladuj(t.w);await UI.open('reactive/draft/d1');return {...t,UI};}

test('brak modułu zdjęć: człowiek widzi błąd, a szkic zostaje bez zdjęcia',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});/* zegary karty (zwolnienie zdjęć po 20 s) nie trzymają procesu po teście */
  const {UI,zapisy,napisy}=await karta();
  await UI.przyjmijZdjecia([{lastModified:0}],'before');
  assert.match(napisy.join(' | '),/Moduł zdjęć jest niedostępny/);
  assert.equal(zapisy.length,0);
});

test('moduł zdjęć nie przyjmuje zdjęcia: zostaje zapasowa kopia i zapis szkicu, bez błędu',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {w,UI,zapisy,napisy}=await karta();
  w.OESTZdjecia={save:async()=>{throw Error('BRAK_MIEJSCA');},zmniejsz:async()=>({blob:{size:7}})};
  await UI.przyjmijZdjecia([{lastModified:0}],'before');
  assert.equal(zapisy.length,1);
  assert.equal(zapisy[0].beforeMediaIds.length,1);
  assert.ok(!napisy.some(t=>/Nie wykonano/.test(t)));
});