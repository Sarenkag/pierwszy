// nap002: audyt (app/www/zdjecia-ui.js:36–38) – łańcuch automatycznej wysyłki na Dysk kończy się już nie pustym catchem:
// nieudana wysyłka zostawia ślad – błąd jest widoczny w danych ekranu (komunikat), nie cisza.
// Przy starym kodzie (pusty .catch) komunikat zostawał pusty i ten test by padł.
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/zdjecia-ui.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w;};
/* telefon: Dysk połączony, automatyczna wysyłka kończy się błędem */
function telefon(o){
  o=o||{};
  const Z={settings:()=>({preset:'wysoka',phoneLimitMB:512,warnMB:100,driveLimitMB:2048,wifiOnly:true,rootName:'OEST',lastSync:0}),
    list:async()=>[],stats:()=>({phoneBytes:0,driveBytes:0,phoneCount:0,driveCount:0,pending:0,pendingBytes:0}),
    search:a=>a,busy:()=>false,PRESETS:{wysoka:{pl:'wysoka',en:'high'}},onChange:()=>{},onSaved:()=>{},
    setSettings:()=>{},remove:async()=>{},sync:async()=>{throw Error(o.blad||'GOOGLE_OFFLINE');}};
  const G={ready:async()=>true,background:fn=>fn(),foreground:fn=>fn(),ensureFolder:async()=>'',uploadFile:async()=>'',findFile:async()=>null,removeFile:async()=>{}};
  const w={addEventListener:()=>{},setTimeout:()=>0,navigator:{},localStorage:{getItem:()=>null},OESTT:pl=>pl,OESTZdjecia:Z,OESTGoogle:G};
  zaladuj(w);
  return w.OESTZdjeciaUI;
}

test('nieudana automatyczna wysyłka na Dysk: człowiek widzi błąd w komunikacie, łańcuch nie kończy się ciszą',async()=>{
  const UI=telefon();
  UI.auto();
  await new Promise(ok=>setTimeout(ok,0)); // całość łańcucha to same obietnice: gotowa przed sprawdzeniem
  const d=await UI.dane();
  assert.match(d.komunikat,/Brak internetu/);
});