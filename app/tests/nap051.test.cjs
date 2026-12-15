// nap051: test poprawki z audytu w app/www/home.js – nieudany zapis języka bez modułu błędów zgłasza błąd oryginału zamiast TypeErrora z protekcji
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/home.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w.OESTHome;};
/* telefon: ustawienia są, awaria zapisu albo motywu decyduje o drodze awaryjnej */
function telefon(o){
  o=o||{};
  const ZAPISANE=[],MOTYWY=[];
  const w={addEventListener:()=>{},dispatchEvent:()=>{},navigator:{},document:{addEventListener:()=>{}},
    OESTT:pl=>pl,OESTNarzedzia:{esc:x=>x,dzienIso:()=>'2026-12-15',dzis:()=>new Date('2026-12-15'),online:()=>true,wifi:()=>true},
    OESTSettings:{update:fn=>{if(o.bladZapisu)throw Error('BRAK_ZAPISU');fn({appearance:{language:'pl'}});}},
    OESTSettingsUI:{applyTheme:()=>{if(o.bladMotywu)throw Error('BRAK_MOTYWU');MOTYWY.push(1);}}};
  if(!o.bezBledow)w.OESTBledy={lang:()=>'pl',zapiszJezyk:l=>ZAPISANE.push(l),text:e=>String(e.message||e)};
  zaladuj(w);
  return {Home:w.OESTHome,ZAPISANE,MOTYWY};
}

test('wszystko działa: motyw zastosowany jak dotąd, awaryjny zapis języka nieużyty',()=>{
  const {Home,ZAPISANE,MOTYWY}=telefon();
  assert.doesNotThrow(()=>Home.jezyk());
  assert.deepEqual(MOTYWY,[1]);
  assert.deepEqual(ZAPISANE,[]);
});

test('zapis ustawień nieudany, moduł błędów jest: język zapisany awaryjnie jak dotąd',()=>{
  const {Home,ZAPISANE}=telefon({bladZapisu:true});
  assert.doesNotThrow(()=>Home.jezyk());
  assert.deepEqual(ZAPISANE,['en']);
});

test('brak modułu błędów przy nieudanym zapisie: jezyk() przekazuje błąd oryginału, nie milczy',()=>{
  const {Home}=telefon({bladZapisu:true,bezBledow:true});
  assert.throws(()=>Home.jezyk(),e=>e instanceof Error&&e.message==='BRAK_ZAPISU','zgłasza się błąd zapisu ustawień');
});

test('motyw nieudany, moduł błędów jest: awaryjny zapis języka działa jak dotąd',()=>{
  const {Home,ZAPISANE}=telefon({bladMotywu:true});
  assert.doesNotThrow(()=>Home.jezyk());
  assert.deepEqual(ZAPISANE,['en']);
});