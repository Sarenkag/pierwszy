const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const kod=fs.readFileSync(path.join(__dirname,'../../inspekcje/vantify-klocek.js'),'utf8');
// pp03 (przegląd 07/12/2026, pkt 5): stan zlecenia „✓ Vantify #nr” idzie za zmianą daty tej samej inspekcji (szkic + termin PPM)
function strona(szkic){
  const mapa=new Map(),el={};
  const w={localStorage:{getItem:k=>mapa.has(k)?mapa.get(k):null,setItem:(k,v)=>mapa.set(k,String(v)),removeItem:k=>mapa.delete(k),
      get length(){return mapa.size;},key:i=>[...mapa.keys()][i]||null},
    OESTReactiveVantify:{state:d=>d.vantify&&d.vantify.id?'open':'none',photosMissing:()=>false}};
  vm.runInNewContext(kod,{window:w});
  const s={typ:{id:'GEN',flush:{vantify:true}},tryb:'one',ppm:{id:'P1'},data:new Date(2026,11,5),szkic,blokada:false,zajete:false};
  const $=k=>el[k]||(el[k]={hidden:false,disabled:false,textContent:'',addEventListener(){}});
  w.OESTVantifyKlocek.init({$:$,T:pl=>pl,zbuduj:()=>Promise.resolve({}),blad:String,
    dzien:d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),stan:()=>s});
  return {w,s,$,render:()=>w.OESTVantifyKlocek.render(),stan:k=>mapa.get(k)||null};
}
test('zmiana daty w tym samym szkicu przenosi założone zlecenie pod nową datę',()=>{
  const a=strona('draft_GEN|c@2026-12-10');
  a.w.localStorage.setItem('oest-vt-P1-2026-12-05',JSON.stringify({id:123,szkic:'draft_GEN|c@2026-12-10'}));
  a.render();
  assert.equal(a.$('vtBtn').textContent,'✓ Vantify #123');
  a.s.data=new Date(2026,11,4);
  a.render();
  assert.equal(a.$('vtBtn').textContent,'✓ Vantify #123','to samo zlecenie, tylko nowa data');
  assert.equal(a.stan('oest-vt-P1-2026-12-05'),null,'starej daty już nie ma');
  assert.match(a.stan('oest-vt-P1-2026-12-04'),/123/);
});
test('zlecenie założone z innego szkicu zostaje na swojej dacie i nie daje stanu pod nową datą',()=>{
  const a=strona('draft_GEN|c@2026-12-17');
  a.w.localStorage.setItem('oest-vt-P1-2026-12-05',JSON.stringify({id:123,szkic:'draft_GEN|c@2026-12-10'}));
  a.render();
  a.s.data=new Date(2026,11,12);
  a.render();
  assert.equal(a.$('vtBtn').textContent,'Open Vantify');
  assert.match(a.stan('oest-vt-P1-2026-12-05'),/123/);
});
test('zlecenie bez szkicu nie jest przenoszone; zlecenie pod nową datą nie jest nadpisywane',()=>{
  const a=strona('draft_GEN|c@2026-12-10');
  a.w.localStorage.setItem('oest-vt-P1-2026-12-05',JSON.stringify({id:456}));
  a.render();
  a.s.data=new Date(2026,11,4);
  a.render();
  assert.equal(a.$('vtBtn').textContent,'Open Vantify','bez szkicu nie wiemy, czyja to inspekcja');
  assert.match(a.stan('oest-vt-P1-2026-12-05'),/456/);
  const b=strona('draft_GEN|c@2026-12-10');
  b.w.localStorage.setItem('oest-vt-P1-2026-12-05',JSON.stringify({id:123,szkic:'draft_GEN|c@2026-12-10'}));
  b.w.localStorage.setItem('oest-vt-P1-2026-12-04',JSON.stringify({id:789,szkic:'draft_GEN|c@2026-12-17'}));
  b.render();
  b.s.data=new Date(2026,11,4);
  b.render();
  assert.equal(b.$('vtBtn').textContent,'✓ Vantify #789','nowa data ma własne zlecenie – nie nadpisujemy');
  assert.match(b.stan('oest-vt-P1-2026-12-05'),/123/);
});
