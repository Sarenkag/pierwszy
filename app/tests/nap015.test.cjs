// nap015: testy dla poprawek z audytu w app/www/questions-ui.js
'use strict';
const test=require('node:test'),assert=require('node:assert');
function setup(){
  const w={};
  global.window=w;
  if(!global.crypto)global.crypto={randomUUID:()=>Math.random().toString(16).slice(2)};
  w.OESTT=(pl,en)=>pl;
  w.OESTSettings={get:()=>({owner:'Anna'})};
  w.OESTOkna={pytaj:async()=>true};
  w.dispatchEvent=()=>{};
  w.addEventListener=()=>{};
  w.OESTQuestionsCore={orderedSections:s=>s.sections};
  const dane={sections:[{id:'s1',name:'Dział',order:0}],questions:[],selections:{},scaleLabels:{A:'a',B:'b',C:'c',D:'d'},ppmTasks:[{id:'t1',name:'Zadanie 1',form:'x'}]};
  w.OESTQuestions={reload:async()=>dane,change:async fn=>{fn(dane);},get:()=>dane};
  w.OEST_PPM={tasks:dane.ppmTasks,forms:{}};
  delete require.cache[require.resolve('../www/questions-ui.js')];
  require('../www/questions-ui.js');
  return {ui:w.OESTQuestionsUI,dane,w};
}

test('ruch pytanie poza wyborem nic nie zmienia',async()=>{
  const {ui}=setup();
  await ui.open();
  const before=JSON.stringify(ui.inspekcje().profil.items);
  ui.ruch('brak',true);
  assert.strictEqual(JSON.stringify(ui.inspekcje().profil.items),before);
});

test('ruch pytanie wybrane przesuwa w liście',async()=>{
  const {ui,dane}=setup();
  await ui.open();
  ui.inspekcje();
  dane.questions.push({id:'q1',section:'s1',text:'A',type:'pass',status:'approved',source:'Anna',tags:[],reasons:[]},{id:'q2',section:'s1',text:'B',type:'pass',status:'approved',source:'Anna',tags:[],reasons:[]});
  ui.wybierz('q1',true);ui.wybierz('q2',true);
  ui.ruch('q1',false);
  assert.deepStrictEqual(ui.inspekcje().profil.items.map(i=>i.questionId),['q2','q1']);
});

test('nowe pytanie bierze źródło z ustawień konta, nie ze sztywnego nazwiska',async()=>{
  const {ui}=setup();
  await ui.open();
  await ui.nowe();
  assert.strictEqual(ui.edytor().d.source,'Anna');
});

test('dzialZapisz edycja istniejącego działu zachowuje jego kolejność',async()=>{
  const {ui,dane}=setup();
  await ui.open();
  dane.sections.push({id:'s2',name:'Nowy',order:1});
  ui.dzialEdytuj('s1');
  ui.formDzial('nazwa','Zmieniony');
  ui.dzialZapisz();
  assert.strictEqual(dane.sections.find(x=>x.id==='s1').order,0);
});

test('dzialZapisz nowy dział dostaje kolejność na końcu listy',async()=>{
  const {ui,dane}=setup();
  await ui.open();
  dane.sections.push({id:'s2',name:'Nowy',order:1});
  ui.dzialEdytuj('s2');
  ui.formDzial('id','');
  ui.formDzial('nazwa','Trzeci');
  ui.dzialZapisz();
  assert.strictEqual(dane.sections[dane.sections.length-1].order,2);
});

test('dzialZapisz nowy dział nie koliduje z istniejącą kolejnością po usunięciu działu',async()=>{
  const {ui,dane}=setup();
  await ui.open();
  dane.sections.length=0;
  dane.sections.push({id:'a',name:'A',order:0},{id:'b',name:'B',order:2});
  ui.dzialEdytuj('a');
  ui.formDzial('id','');
  ui.formDzial('nazwa','C');
  ui.dzialZapisz();
  const orders=dane.sections.map(x=>x.order);
  assert.strictEqual(new Set(orders).size,orders.length);
  assert.strictEqual(dane.sections[dane.sections.length-1].order,3);
});