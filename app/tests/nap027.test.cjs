// nap027: test poprawki z audytu w app/www/settings-ui.js – wylogowanie bez elementu logoutBtn nie wywrotka
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/settings-ui.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w.OESTSettingsUI;};
/* telefon: ustawienia i Google obecne, document decyduje czy jest przycisk logoutBtn */
function telefon(przycisk){
  const w={addEventListener:()=>{},OESTT:pl=>pl,OESTSettings:{get:()=>({appearance:{}})},OESTGoogle:{disconnect:()=>{}},OESTPrzycisk:{leave:()=>true}};
  global.document={getElementById:id=>id==='logoutBtn'?przycisk:null};
  return w;
}

test('brak przycisku logoutBtn: wylogowanie nie wywrotka',()=>{
  const w=telefon(null),UI=zaladuj(w);
  try{assert.doesNotThrow(()=>UI.kontoWyloguj());}finally{delete global.document;}
});

test('przycisk logoutBtn jest: wylogowanie klika jak dotąd',()=>{
  let kliknieto=0;const w=telefon({click:()=>{kliknieto++;}}),UI=zaladuj(w);
  try{UI.kontoWyloguj();assert.equal(kliknieto,1);}finally{delete global.document;}
});