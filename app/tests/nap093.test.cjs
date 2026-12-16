// nap093: test poprawki z audytu w app/www/calendar-ui.js – komunikat błędu akcji kalendarza inspekcji przechodzi przez errText, nie surowy kod
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/calendar-ui.js');
const TLU=['ANDROID_CALENDAR_REQUIRED','Ten kalendarz wymaga Androida.','CALENDAR_NOT_ENABLED','Kalendarz nie jest włączony.'];
function zaladuj(){
  const w={OESTT:(pl,en)=>pl,OESTBledy:{text:m=>m===TLU[0]?TLU[1]:m===TLU[2]?TLU[3]:m},OESTSettings:{get:()=>({calendar:{shiftCalendarId:'',enabled:false}})},OESTLadowanie:{kroki:()=>({krok:async(_,fn)=>fn(),gotowe:()=>{},blad:()=>{},zakonczone:()=>true})},Capacitor:{isNativePlatform:()=>false,Plugins:{}}};
  global.window=w;delete require.cache[PLIK];require(PLIK);
  return w.OESTCalendarUI;
}

test('bledy akcji poza grafikiem ida przez tlumaczenie OESTBledy, nie surowym kodem',async()=>{
  const ui=zaladuj();
  const r=await ui.otworz();
  assert.equal(r.tekst,TLU[1]);
  assert.equal(r.blad,true);
});

test('bledy akcji grafiku nadal ida przez tlumaczenie OESTBledy',async()=>{
  const ui=zaladuj();
  const r=await ui.grafikOdczytaj();
  assert.equal(r.tekst,TLU[3]);
  assert.equal(r.blad,true);
});