// nap052: test poprawki z audytu w app/www/powertrace.js – napisy PL na ekranie rozdzielni mają parę EN (L), listy budynków bierzą się z jednego źródła (FLOORS)
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/powertrace.js');

const ROZDZIELNIA={id:'b1',code:'RZ-1',building:'Tower A',floor:'LG',location:'A-101',upstreamCode:'RZ-0',
  boxPhotos:[{id:'p1',preview:'a.jpg',blob:{},hash:'h1'}],cardPhotos:[{id:'p2',preview:'b.jpg',blob:{},hash:'h2'}]};

/* telefon: ekran rozdzielni z jedną rozdzielnią, dokument udaje tylko kontener widoku */
function ekran(jezyk){
  const widok={className:'',innerHTML:'',onclick:null,querySelectorAll:()=>[],querySelector:()=>null};
  const w={addEventListener:()=>{},
    OESTT:(pl,en)=>jezyk==='en'?en:pl,
    OESTNarzedzia:{esc:x=>String(x)},
    OESTPowerCore:{empty:()=>({boards:[],circuits:[]}),normalize:s=>String(s).toLowerCase()},
    OESTSettings:{get:()=>({owner:'oest'})},
    OESTPowerStore:{createRepository:()=>({read:async()=>({boards:[ROZDZIELNIA],circuits:[]})})}};
  global.document={getElementById:id=>id==='v-powertrace'?widok:null,querySelectorAll:()=>[]};
  global.window=w;
  global.URL=class{static createObjectURL(){return 'blob:oest';}static revokeObjectURL(){}};
  delete require.cache[PLIK];require(PLIK);
  return w.OESTPowerTrace;
}

async function strona(jezyk,trasa){
  const Trace=ekran(jezyk),widok=global.document.getElementById('v-powertrace');
  await Trace.open(trasa);
  return widok.innerHTML;
}

/* wartości z rozwijanego wyboru budynku: filtr na ekranie głównym albo formularz rozdzielni */
function budynki(html){
  const m=html.match(/<select[^>]*(?:id="ptBuilding"|data-pt-field="building")[^>]*>([\s\S]*?)<\/select>/);
  return m?Array.from(m[1].matchAll(/value="([^"]*)"/g),x=>x[1]):null;
}

test('en: filtry na ekranie głównym mają angielskie pary, polskich napisów nie zostaje',async()=>{
  const html=await strona('en','powertrace');
  assert.doesNotMatch(html,/Najpierw budynek|>Wszystkie</);
  assert.match(html,/>All<\/option>/);
  assert.match(html,/>Choose a building first<\/option>/);
});

test('pl: filtry na ekranie głównym wyglądają jak dotąd',async()=>{
  const html=await strona('pl','powertrace');
  assert.match(html,/>Wszystkie<\/option>/);
  assert.match(html,/>Najpierw budynek<\/option>/);
});

test('en: formularz nowej rozdzielni ma angielskie pary i listę budynków z jednego źródła',async()=>{
  const glowne=await strona('en','powertrace');
  const formularz=await strona('en','powertrace/new');
  assert.doesNotMatch(formularz,/Najpierw budynek|Edycja rozdzielni|Pomieszczenie|Surowy tekst|<h2>Obwody/);
  assert.match(formularz,/>Choose a building first<\/option>/);
  assert.match(formularz,/Room \/ location/);
  assert.match(formularz,/<h1>Edit board<\/h1>/);
  assert.match(formularz,/<h2>Circuits<\/h2>/);
  assert.deepEqual(budynki(formularz),budynki(glowne));
  assert.deepEqual(budynki(glowne),['','Tower A','Tower B','Pavilion']);
});

test('en: podgląd rozdzielni i edycja mają angielskie pary',async()=>{
  const podglad=await strona('en','powertrace/view/b1');
  const edycja=await strona('en','powertrace/edit/b1');
  assert.doesNotMatch(podglad,/Zasilana z:/);
  assert.match(podglad,/Powered from:/);
  assert.doesNotMatch(edycja,/OCR — tylko pomocniczy szkic|>Skrzynka 1<\/option>|>Karta 1<\/option>/);
  assert.match(edycja,/<h2>OCR — auxiliary sketch only<\/h2>/);
  assert.match(edycja,/>Box 1<\/option>/);
  assert.match(edycja,/>Card 1<\/option>/);
});