// nap046: get() na starszych ustawieniach bez klucza grupy (np. mail) i bez pola w grupie (np. sync.maxConcurrent) uzupełnia wartości domyślne zamiast rzucić SETTINGS_SCHEMA
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createStore}=require('../www/settings-store.js');

function makeStore(){
  const data={};
  const storage={getItem:k=>Object.prototype.hasOwnProperty.call(data,k)?data[k]:null,setItem:(k,v)=>{data[k]=String(v);}};
  return {store:createStore({storage:storage,account:()=>({id:'u1'})}),data:data};
}

test('get(): starsze ustawienia bez grupy mail i bez pola sync.maxConcurrent dostają wartości domyślne',()=>{
  const a=makeStore();
  a.store.get(); // zapisuje pełne ustawienia domyślne
  const stored=JSON.parse(a.data['oest.settings.v1.u1']);
  delete stored.mail;
  delete stored.sync.maxConcurrent;
  const b=makeStore();
  b.data['oest.settings.v1.u1']=JSON.stringify(stored);
  const s=b.store.get();
  assert.deepEqual(s.mail,{managerId:'',engineerId:''});
  assert.equal(s.sync.maxConcurrent,1);
  assert.equal(s.sync.preferWifi,true);
});

test('get(): zapisane wartości grup nie są nadpisywane domyślnymi',()=>{
  const a=makeStore();
  a.store.get();
  const stored=JSON.parse(a.data['oest.settings.v1.u1']);
  stored.profile.first='Jan';
  stored.calendar.weeks=12;
  const b=makeStore();
  b.data['oest.settings.v1.u1']=JSON.stringify(stored);
  const s=b.store.get();
  assert.equal(s.profile.first,'Jan');
  assert.equal(s.calendar.weeks,12);
});