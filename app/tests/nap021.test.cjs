// nap021: test poprawki z audytu w app/www/calendar-sync.js – uszkodzony zapis nie blokuje synchronizacji na zawsze
'use strict';
const test=require('node:test'),assert=require('node:assert');
globalThis.OESTNarzedzia=require('../../moduly/narzedzia/narzedzia.js');
const {createController}=require('../www/calendar-sync.js');

function setup(zapis){
  const ustawienia={owner:'Anna',calendar:{enabled:true,nativeCalendarId:'k1',shiftCalendarId:'s1',shiftCalendarName:'Praca',weeks:4,workdayMode:'all',groups:['fire'],exportInspections:false,shiftMarkers:false}};
  const magazyn=new Map();
  if(zapis!==undefined)magazyn.set('oest.calendar.v1.Anna',zapis);
  const kalendarz={getEvents:async()=>({events:[]}),applyChanges:async x=>({applied:x.operations.length}),readShifts:async()=>({instances:[]})};
  const api=createController({
    store:{get:()=>ustawienia,update:fn=>fn(ustawienia),scheduleOn:()=>({effectiveFrom:'2026-01-01',start:'08:00',end:'16:00'}),setCalendarShifts:()=>{}},
    storage:{getItem:k=>magazyn.has(k)?magazyn.get(k):null,setItem:(k,v)=>magazyn.set(k,String(v))},
    source:()=>({tasks:[],dues:{}}),plugin:()=>kalendarz,today:()=>'2026-12-15'
  });
  return {api,magazyn};
}

test('uszkodzony zapis jest widoczny jako blad, a nie jako pusty kalendarz bez informacji',()=>{
  const {api}=setup('{nieprawidlowy');
  const s=api.status();
  assert.deepStrictEqual(s.receipts,[]);
  assert.strictEqual(s.eventCount,0);
  assert.ok(s.lastError,'uszkodzony zapis musi pokazac blad');
});

test('uszkodzony zapis nie przerywa synchronizacji i jest nadpisywany poprawnym stanem',async()=>{
  const {api,magazyn}=setup('{nieprawidlowy');
  const wynik=await api.sync();
  assert.strictEqual(wynik.applied,0);
  const zapis=JSON.parse(magazyn.get('oest.calendar.v1.Anna'));
  assert.deepStrictEqual(zapis.receipts,[]);
  assert.strictEqual(zapis.lastError,'');
  assert.ok(zapis.lastSyncAt);
});

test('uszkodzony zapis nie przerywa odczytu grafiku',async()=>{
  const {api,magazyn}=setup('{nieprawidlowy');
  const wynik=await api.readShifts();
  assert.strictEqual(wynik.days,0);
  const zapis=JSON.parse(magazyn.get('oest.calendar.v1.Anna'));
  assert.strictEqual(zapis.shiftError,'');
});
