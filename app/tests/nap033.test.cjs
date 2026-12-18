const {test}=require('node:test'),assert=require('node:assert/strict'),F=require('../../inspekcje/flush.js');
// nap033: tydzień nie wybrany (start = 0) nie może dać raportu z pustymi polami tygodnia i „All outlets flushed”
const XML='A<!--ROW-->{o}|{c11}|{c12}|{c1}|{c2}|{c3}|{c4}<!--ROW-->B';
function dane(week){return {year:2026,month:10,week:week,date:new Date(2026,10,9),name:'G & S',taps:[{name:'Tap <1>',state:'no',note:'Seized'}]};}
test('tydzień 1–5: Yes/No i data w kolumnach tego tygodnia, nazwa i notatka escapowane',()=>{
  const out=F.fill(XML,dane(2));
  assert.equal(out,'A'+['Tap &lt;1&gt;','G &amp; S','Seized','','','No','09.11.2026'].join('|')+'B');
});
test('week 0 (przed wyborem tygodnia) i tygodnie poza 1–5: fill odmawia budowy raportu',()=>{
  for(const week of [0,6,-1,undefined,null]) assert.throws(()=>F.fill(XML,dane(week)),/FLUSH_WEEK/);
});
test('podsumowanie samo nie mówi „wszystko zalane” dla raportu, którego nie da się zbudować',()=>{
  assert.throws(()=>F.fill(XML,dane(F.start({taps:['Tap']}).week)),/FLUSH_WEEK/);
});
