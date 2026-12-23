// nap027: test poprawki z audytu w app/www/settings-ui.js – wylogowanie usuwa zapisane konto (OESTKonto.clear) i otwiera ekran start
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/settings-ui.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w.OESTSettingsUI;};
/* telefon: ustawienia i Google obecne; moduły konta i ekranów dokłada test */
function telefon(){
  const w={addEventListener:()=>{},OESTT:pl=>pl,OESTSettings:{get:()=>({appearance:{}})},OESTGoogle:{disconnect:()=>{}},OESTPrzycisk:{leave:()=>true}};
  return w;
}

test('brak OESTKonto i OESTEkrany: wylogowanie nie wywrotka',()=>{
  const w=telefon(),UI=zaladuj(w);
  try{assert.doesNotThrow(()=>UI.kontoWyloguj());}finally{delete global.document;}
});

test('OESTKonto i OESTEkrany są: wylogowanie czyści konto raz i ida na start',()=>{
  const w=telefon();let wyczyszczono=0,zaiowano=null;
  w.OESTKonto={clear:()=>{wyczyszczono++;}};w.OESTEkrany={go:t=>{zaiowano=t;}};
  const UI=zaladuj(w);
  try{UI.kontoWyloguj();assert.equal(wyczyszczono,1);assert.equal(zaiowano,'start');}finally{delete global.document;}
});