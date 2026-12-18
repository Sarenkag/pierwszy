// nap072: poprawka z audytu w moduly/ladowanie/ladowanie.js – sprawdzenie internetu kończy się jawnym błędem, gdy brakuje OESTNarzedzia, zamiast przechodzić dalej
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../../moduly/ladowanie/ladowanie.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w.OESTLadowanie;};
/* bez szkieletu (jak w testach Node modułu): kroki na wewnętrznym werblu; T układa PL|EN */
function krokiZ(o){
  const w={OESTT:(pl,en)=>pl+'|'+en};
  if(o.narzedzia)w.OESTNarzedzia=o.narzedzia;
  return zaladuj(w).kroki('Wyślij do Vantify');
}

test('brak OESTNarzedzia: sprawdzenie internetu pokazuje błąd PL i EN zamiast przejść dalej',async()=>{
  const k=krokiZ({});
  await assert.rejects(k.sprawdz(['internet']),e=>{
    assert.match(e.message,/Brak modułu narzędzi/);
    assert.match(e.message,/No tools module/);
    return true;
  });
});

test('internet dostępny: sprawdzenie internetu przechodzi jak dotąd',async()=>{
  const k=krokiZ({narzedzia:{online:()=>true}});
  await k.sprawdz(['internet']);
});

test('brak internetu: sprawdzanie internetu kończy się dotychczasowym błędem',async()=>{
  const k=krokiZ({narzedzia:{online:()=>false}});
  await assert.rejects(k.sprawdz(['internet']),/Brak internetu – nic nie zostało wysłane/);
});