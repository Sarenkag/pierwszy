// nap057: test poprawki z audytu w app/www/reactive-tree.js – gotowce wskazują liść ścieżką etykiet, a nie pozycją na liście wariantów
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const T=require('../www/reactive-tree.js');

const wTree=(n,rodzic,out=new Map())=>{out.set(n.id,{node:n,rodzic});(n.children||[]).forEach(k=>wTree(k,n,out));return out;};
const DRZEWKO=wTree(T.tree,null);
/* cel każdej gotowcy: etykieta rodzica i etykieta liścia (tożsamość, nie numer na liście) */
const CEL={'Zepsuta klamka':['Klamka','Zepsuta'],'Zepsuty zamek':['Zamek','Zepsuty'],'Drzwi auto nie działają':['Automatyczne','Nie działają'],'Drzwi auto działają źle':['Automatyczne','Działają niesprawnie'],'Zatkana toaleta':['Toaleta','Zatkana'],'Zmywarka nie działa':['Zmywarka','Nie działa'],'Brama się nie domyka':['Bramy','Brama się nie domyka'],'Inny problem z bramą':['Bramy','Inny problem z bramą'],'Uszkodzony panel ogrodzenia':['Ogrodzenie','Elementy połamane'],'Bateria w fobie':['Na fob','Bateria'],'Otwarcie drzwi':['Na fob','Otwarcie na prośbę'],'Wymiana żarówki':['Pojedyncze','Nie działa']};

test('gotowce: każda prowadzi do istniejącego liścia w drzewku',()=>{
  assert.deepEqual(T.presets.map(p=>p.label).sort(),Object.keys(CEL).sort());
  for(const p of T.presets){const cel=DRZEWKO.get(p.id);assert.ok(cel&&cel.rodzic&&!cel.node.children,'gotowca bez liścia: '+p.label+' -> '+p.id);}
});

test('gotowce: cel odpowiada nazwie gotowca etykietami, więc zmiana kolejności wariantów go nie przepina',()=>{
  for(const p of T.presets){const [rodzic,lisc]=CEL[p.label],cel=DRZEWKO.get(p.id);assert.equal(cel.rodzic.label,rodzic,p.label);assert.equal(cel.node.label,lisc,p.label);}
});