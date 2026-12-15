// nap034: test poprawki z audytu w app/www/zdjecia-ui.js – TypeError nie udaje „braku internetu”, brak modułu jest widoczny, limity nie są NaN, driveId nie zostaje po usunięciu
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/zdjecia-ui.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w;};
/* telefon: jedno zdjęcie na Dysku, okienko potwierdza, komunikaty łapią toasty */
function telefon(o){
  o=o||{};
  const NAPISY=[],ZAPISANE=[],USUNIETE=[],DRIVE=[];
  const Z={settings:()=>o.ustawienia||{preset:'wysoka',phoneLimitMB:512,warnMB:100,driveLimitMB:2048,wifiOnly:true,lastSync:0},
    list:async()=>o.zdjecia||[],stats:()=>({phoneBytes:5242880,driveBytes:0,phoneCount:1,driveCount:0,pending:1,pendingBytes:1024}),
    search:a=>a,busy:()=>!!o.zajety,PRESETS:{wysoka:{pl:'wysoka',en:'high'}},onChange:()=>{},onSaved:()=>{},
    setSettings:s=>ZAPISANE.push(s),remove:async id=>{if(o.bladRekordu)throw Error('BRAK_MIEJSCA');USUNIETE.push(id);},sync:async()=>({sent:0})};
  const G={foreground:fn=>fn(),removeFile:async id=>{DRIVE.push(id);if(o.bladDysku)throw Error('HTTP 500');}};
  const w={addEventListener:()=>{},setTimeout:()=>0,navigator:{},OESTT:pl=>pl,OESTOkna:{toast:t=>NAPISY.push(t),pytaj:async()=>true},OESTGoogle:G};
  if(!o.bezModulu)w.OESTZdjecia=Z;
  zaladuj(w);
  return {UI:w.OESTZdjeciaUI,NAPISY,ZAPISANE,USUNIETE,DRIVE};
}
const ZDJECIE=[{id:'p1',name:'f.jpg',day:'2026-12-15',driveId:'d1'}];

test('błąd TypeError nie jest podawany człowiekowi jako brak internetu, „Failed to fetch” tak jak dotąd',()=>{
  const {UI}=telefon();
  assert.doesNotMatch(UI.errText(new TypeError('Z.settings is not a function')),/Brak internetu/);
  assert.match(UI.errText(Error('Failed to fetch')),/Brak internetu/);
});

test('brak modułu zdjęć: człowiek widzi błąd, ekran nie milknie bez komunikatu',()=>{
  const {NAPISY}=telefon({bezModulu:true});
  assert.match(NAPISY.join(' | '),/Moduł zdjęć jest niedostępny/);
});

test('limit niepodany w ustawieniach: pasek pokazuje 0%, nie NaN',async()=>{
  const {UI}=telefon({ustawienia:{preset:'wysoka',driveLimitMB:2048}});
  const d=await UI.dane();
  assert.equal(d.telefon.procent,0);
  assert.equal(d.dysk.procent,0);
});

test('puste pole limitu w formularzu: do ustawień nie wchodzi NaN, zostaje wartość z modułu',()=>{
  const {UI,ZAPISANE}=telefon();
  UI.zapisz({preset:'wysoka',phoneLimitMB:'',warnMB:'abc'});
  assert.equal(ZAPISANE[0].phoneLimitMB,512);
  assert.equal(ZAPISANE[0].warnMB,100);
});

test('usunięcie zdjęcia: rekord i plik na Dysku znikają',async()=>{
  const {UI,USUNIETE,DRIVE}=telefon({zdjecia:ZDJECIE});
  assert.equal((await UI.usun('p1')).ok,true);
  assert.deepEqual(USUNIETE,['p1']);
  assert.deepEqual(DRIVE,['d1']);
});

test('rekordu nie da się usunąć: plik na Dysku zostaje, człowiek widzi błąd',async()=>{
  const {UI,USUNIETE,DRIVE}=telefon({zdjecia:ZDJECIE,bladRekordu:true});
  const wynik=await UI.usun('p1');
  assert.equal(wynik.ok,false);
  assert.deepEqual(USUNIETE,[]);
  assert.deepEqual(DRIVE,[]);
});

test('Dysk nie przyjmuje usunięcia po usunięciu rekordu: komunikat mówi, co zostało',async()=>{
  const {UI,USUNIETE,DRIVE}=telefon({zdjecia:ZDJECIE,bladDysku:true});
  const wynik=await UI.usun('p1');
  assert.equal(wynik.ok,false);
  assert.deepEqual(USUNIETE,['p1']);
  assert.deepEqual(DRIVE,['d1']);
  assert.match(wynik.blad,/Dysku/);
});

test('wysyłka nadal trwa: usunięcie czeka krótko i kończy się komunikatem, nie minutami czekania',async()=>{
  const {UI}=telefon({zdjecia:ZDJECIE,zajety:true});
  const wczesne=global.setTimeout;global.setTimeout=f=>{f();return 0;};
  try{assert.match((await UI.usun('p1')).blad,/Trwa wysyłka/);}finally{global.setTimeout=wczesne;}
});