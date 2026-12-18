// nap053: test poprawki z audytu w app/www/pogoda.js – zacięte żądanie pogody ma limit czasu, ekran główny dostaje ostatnią zapisaną pogodę i nie zostawia timera
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/pogoda.js');
const prawdziwysetTimeout=global.setTimeout;

function ekran(pobiera,zapis){
  const w={localStorage:{getItem:()=>zapis||null,setItem:(_,nowe)=>{zapis=nowe;}},OESTNarzedzia:{online:()=>true},AbortController,setTimeout:fn=>global.setTimeout(fn),clearTimeout:id=>global.clearTimeout(id),fetch:pobiera};
  global.window=w;
  delete require.cache[PLIK];require(PLIK);
  return w.OESTPogoda;
}

test('sieć się nie zacięła: pogoda nadal się zapisuje i timer timeoutu zniknął',async()=>{
  let zaplanowane=0,wolne=0;
  global.setTimeout=(fn)=>{zaplanowane++;return prawdziwysetTimeout(fn,1);};global.clearTimeout=()=>{wolne++;};
  const Pogoda=ekran(()=>Promise.resolve({ok:true,json:async()=>({current:{temperature_2m:21,weather_code:0},daily:{time:['2026-12-15'],weather_code:[0],temperature_2m_max:[21],temperature_2m_min:[12]}})}),null);
  const wynik=await Pogoda.load(true);
  assert.equal(wynik.now.temp,21);
  assert.equal(zaplanowane,1);assert.equal(wolne,1);
});

test('żądanie wisi bez końca: pogoda wraca do zapisanej w pamięci i nie blokuje ekranu głównego',async()=>{
  let zaplanowane=0;
  global.setTimeout=(fn)=>{zaplanowane++;return prawdziwysetTimeout(fn,1);};global.clearTimeout=()=>{};
  const Pogoda=ekran((url,o)=>new Promise((rozzwiaz,odrzuc)=>{if(o&&o.signal)o.signal.addEventListener('abort',()=>odrzuc(Error('AbortError')));}),'{"t":1,"now":{"temp":17,"c":2},"days":{}}'); // odpowiedź nigdy nie przychodzi, przerywa limit czasu
  const wynik=await Pogoda.load(true);
  assert.equal(zaplanowane,1);
  assert.equal(wynik.now.temp,17);
});