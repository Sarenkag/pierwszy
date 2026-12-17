// nap042: moduly/word-pdf/word-pdf.js czyta moduly/narzedzia przez guard – bez OESTNarzedzia zWorda oddaje null zamiast rzucić TypeError
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require(require.resolve('../../moduly/word-pdf/word-pdf.js'));
const N=require(require.resolve('../../moduly/narzedzia/narzedzia.js'));

function silnik(pdfBytes){
  globalThis.Capacitor={isPluginAvailable:(n)=>n==='LibreOffice',Plugins:{LibreOffice:{toPdf:async()=>({pdf:N.bytesToB64(pdfBytes)})}}};
}

test('bez modułu narzędzi zWorda oddaje null i nie woła silnika',async()=>{
  delete globalThis.OESTNarzedzia;
  let wezwane=0;
  globalThis.Capacitor={isPluginAvailable:()=>true,Plugins:{LibreOffice:{toPdf:async()=>{wezwane++;return {pdf:''};}}}};
  assert.equal(await P.zWorda(new Uint8Array([1,2,3])),null,'brak modułu narzędzi = PDF nie powstał, a nie TypeError');
  assert.equal(wezwane,0,'silnik nie jest wołany bez base64');
});

test('z modułem narzędzi PDF pochodzi z bajtów zwróconych przez silnik',async()=>{
  globalThis.OESTNarzedzia=N;
  const pdf=new Uint8Array([9,8,7,6,5]);
  silnik(pdf);
  assert.deepEqual(Array.from(await P.zWorda(new Uint8Array([1,2,3,4]))),Array.from(pdf),'ten sam PDF co zwrócił silnik');
});