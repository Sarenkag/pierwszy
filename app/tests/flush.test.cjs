const {test}=require('node:test'),assert=require('node:assert/strict'),PizZip=require('pizzip'),F=require('../../inspekcje/flush.js');
global.window={};global.localStorage={getItem(){return null},setItem(){}};require('../www/ppm.js');const TPL_FLUSH=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../moduly/wzory/flush.docx')); // wzór z modułu Wzory
const P=window.OEST_PPM;
function doc(k,opt={}){const f=P.forms.flush[k],z=new PizZip(TPL_FLUSH);const taps=f.taps.map((n,i)=>({name:n,state:opt.states?.[i]||'yes',note:opt.notes?.[i]||''}));
  const d={building:f.building,year:2026,month:10,week:opt.week||2,date:new Date(2026,10,9),name:'G & S',taps};return {xml:F.fill(z.file('word/document.xml').asText(),d),hdr:F.header(z.file('word/header1.xml').asText(),f.building),d};}
const text=x=>[...x.matchAll(/<w:t(?: [^>]*)?>([^<]*)/g)].map(m=>m[1]).join('|');
test('trzy inspekcje Flush mają swoje listy kranów i wspólny wzór',()=>{for(const [id,k,n] of [['EFA-INS-004','TA',12],['EFA-INS-026','TB',16],['EFA-INS-012','P',2]]){const t=P.tasks.find(t=>t.id===id);assert.equal(t.flush,k);assert.equal(t.form,'folder');assert.equal(P.forms.flush[k].taps.length,n);}});
test('wiersz na każdy kran, Yes/No/N/A tylko w kolumnie wybranego tygodnia, bez pól i znaczników',()=>{const {xml}=doc('TA',{week:3,states:{1:'no',2:'na'},notes:{1:'Seized <tap>'}});
  assert.doesNotMatch(xml,/\{[a-z]+\d*\}|<!--ROW-->/);assert.equal((xml.match(/<w:tr[ >]/g)||[]).length,3+3+12);
  const rows=xml.split(/<w:tr[ >]/).slice(7).map(r=>(r.match(/<w:tc>.*?<\/w:tc>/gs)||[]).map(text));
  assert.deepEqual(rows[0].slice(0,13),['Disable Toilet LG','','','','','Yes','09.11.2026','','','','','G &amp; S','']);
  assert.equal(rows[1][5],'No');assert.equal(rows[1][12],'Seized &lt;tap&gt;');assert.equal(rows[2][5],'N/A');assert.equal(rows[2][6],'');});
test('bieżący rok i miesiąc na zielono, lata od bieżącego',()=>{const {xml}=doc('P');assert.equal((xml.match(/w:fill="92D050"/g)||[]).length,2);assert.match(xml,/2026<\/w:t>.*2031<\/w:t>/s);
  const nov=xml.split('November')[0];assert.match(nov.slice(nov.lastIndexOf('<w:tc>')),/92D050/);});
test('nagłówek: TOWER A / TOWER B / PAVILION',()=>{assert.match(text(doc('TA').hdr),/TOWER\| A/);assert.match(text(doc('TB').hdr),/TOWER\| B/);const p=text(doc('P').hdr);assert.match(p,/PAVILION/);assert.doesNotMatch(p,/TOWER/);});
test('podsumowanie: niezalane krany → Fault Log',()=>{assert.equal(F.summary({taps:[{state:'yes'},{state:'na'}]}),'All outlets flushed (1 N/A)');assert.match(F.summary({taps:[{state:'no'}]}),/Fault and Remedial/);});
test('Date odznaczone: kolumna daty pusta, Yes zostaje',()=>{const f=P.forms.flush.P,z=new PizZip(TPL_FLUSH);const xml=F.fill(z.file('word/document.xml').asText(),{building:'Pavilion',year:2026,month:0,week:1,date:new Date(2026,0,5),noDate:true,name:'',taps:f.taps.map(n=>({name:n,state:'yes',note:''}))});assert.doesNotMatch(xml,/05\.01\.2026/);assert.match(xml,/>Yes</);});

// 21/11/2026: basic form Flushing ze strefami (moduly/wzory: ramka basic.docx + flush-*-srodek.docx) – Grzegorz: grupy stref, TB bez apartamentów, stałe zdanie
const Docxtemplater=require('docxtemplater'),fs2=require('node:fs'),path2=require('node:path');
// wzór basic Flushing = ramka basic.docx + plik środka, składane przez moduł Wzory (Grzegorz 21/11/2026 17:33) – test bierze bajty z modułu jak apka
const WZ=path2.join(__dirname,'../../moduly/wzory');globalThis.PizZip=PizZip;if(globalThis.window)globalThis.window.PizZip=PizZip;{const OWd=require('../../moduly/word/word.js');OWd.biblioteki({PizZip,Docxtemplater});globalThis.OESTWord=OWd;if(globalThis.window)globalThis.window.OESTWord=OWd;}require(path2.join(WZ,'wzory.js'));const OW=(globalThis.window||globalThis).OESTWzory;
for(const w of OW.lista())OW.ustaw(w.id,fs2.readFileSync(path2.join(WZ,w.plik)));
const ALL='All listed Outlets flushed in accordance with the site Legionella Control procedures. Water drawn through each to prevent stagnation.';
const PART='Outlets marked as flushed were flushed in accordance with the site Legionella Control procedures. Water drawn through each to prevent stagnation.';
function basic(k,states={},notes={}){const f=P.forms.flush[k],taps=f.taps.map((n,i)=>({name:n,state:states[i]||'yes',note:notes[i]||''}));
  const z=new PizZip(OW.bajty(f.wzorBasic));const dt=new Docxtemplater(z,{paragraphLoop:true,linebreaks:true,nullGetter:()=>''});
  dt.render(Object.assign({title:f.title,date:'21/11/2026'},F.basicPola({taps,strefy:f.strefy})));return dt.getZip().file('word/document.xml').asText();}
test('strefy: każdy kran dokładnie w jednej strefie, TB bez apartamentów, każdy budynek ma swój wzór basic',()=>{
  for(const k of ['TA','TB','P']){const f=P.forms.flush[k],w=[].concat(...f.strefy.map(z=>z[1]));
    assert.deepEqual([...w].sort(),[...f.taps].sort(),k);assert.equal(new Set(w).size,w.length,k);
    assert.ok(OW.bajty(f.wzorBasic).length>1000,f.wzorBasic);}
  assert.ok(!P.forms.flush.TB.taps.some(t=>/Apartment/.test(t)));});
test('basic Flushing: wszystkie Yes → ☑ przy każdym kranie, strefa „n/n”, zdanie ALL, bez Overall Condition i bez nawiasów',()=>{
  const x=basic('TB'),t=text(x);assert.doesNotMatch(t,/[{}]/);assert.equal((t.match(/☑/g)||[]).length,16);assert.doesNotMatch(t,/☒|N\/A|Overall Condition/);
  assert.match(t,/SPA &amp; WELLNESS   ·   7\/7/);assert.ok(t.includes(ALL));assert.ok(!t.includes(PART));});
test('basic Flushing: No i N/A → ☒ i N/A przy właściwym kranie, licznik strefy, notatka przy nazwie, zdanie PART',()=>{
  const f=P.forms.flush.TA,i=f.taps.indexOf('Private Dining'),j=f.taps.indexOf('Bin Store');
  const t=text(basic('TA',{[i]:'no',[j]:'na'},{[i]:'Seized'}));
  assert.match(t,/Private Dining\| – Seized\|☒/);assert.match(t,/Bin Store\|N\/A/);assert.match(t,/LEVEL 49   ·   4\/5/);assert.match(t,/BACK OF HOUSE   ·   1\/2/);
  assert.equal((t.match(/☑/g)||[]).length,10);assert.ok(t.includes(PART));assert.ok(!t.includes(ALL));});
test('szkic TB sprzed zmiany (20 kranów, bez nazw): odpowiedzi, notatki, tydzień i formularz pierwszych 16 kranów zostają (DATA-002)',()=>{
  const n=P.forms.flush.TB.taps,old={on:true,week:3,open:{1:true},taps:Array.from({length:20},(_,i)=>({state:i===2?'no':i===5?'na':'yes',note:i===2?'Seized':''}))};
  const m=F.migrujSzkic(old,n);assert.equal(m.taps.length,16);assert.equal(m.taps[2].state,'no');assert.equal(m.taps[2].note,'Seized');assert.equal(m.taps[5].state,'na');
  assert.equal(m.week,3);assert.equal(m.on,true);assert.deepEqual(m.names,n);
  const z=F.migrujSzkic({names:['A','B'],taps:[{state:'no',note:'x'},{state:'na',note:''}]},['B','C','A']);assert.deepEqual(z.taps.map(t=>t.state),['na','yes','no']);
  assert.equal(F.migrujSzkic({taps:[{state:'no'}]},['A','B']),null);assert.equal(F.migrujSzkic(null,['A']),null);});
test('zdjęcia kranów idą za kranem; usunięty kran (apartament TB) → zdjęcie ogólne, nie osierocone (uwaga Codex #187)',()=>{
  const n=P.forms.flush.TB.taps;assert.deepEqual(F.mapaKranow({taps:Array(20).fill({state:'yes'})},n),[...n.map((_,i)=>i),null,null,null,null]);
  assert.deepEqual(F.mapaKranow({names:['A','B','C'],taps:[{},{},{}]},['C','A']),[1,null,0]);assert.equal(F.mapaKranow({taps:[{}]},['A','B']),null);});// „↺ Przywróć inspekcję” Flushing (przywrócone 25.11.2026): dane z raportu w kolejce (it.snap), nie z PDF; lista kranów mogła się zmienić od raportu
test('przywracanie Flushing z danych raportu: tydzień, odpowiedzi, notatki i zdjęcia przy kranach idą za nazwą kranu; PDF nie jest czytany',()=>{
  const n=P.forms.flush.TB.taps,snap={fl:{week:3,names:n.slice(),taps:n.map((_,i)=>({state:i===1?'no':i===4?'na':'yes',note:i===1?'Valve stiff':''}))},photos:[{zid:'a',tap:0},{zid:'b',tap:2},{zid:'c'}]};
  const nowa=[n[2],n[0],'Nowy kran',n[1]];
  const m=F.migrujSzkic(snap.fl,nowa),mt=F.mapaKranow(snap.fl,nowa);
  assert.equal(m.week,3);
  assert.equal(m.taps.length,4);
  assert.deepEqual(m.taps[3],{state:'no',note:'Valve stiff'}); // kran 2 z raportu jest teraz czwarty
  assert.equal(m.taps[2].state,'yes'); // nowy kran: domyślne Yes
  assert.equal(mt[0],1);assert.equal(mt[2],0);assert.equal(mt[4],null); // zdjęcie usuniętego kranu → zdjęcie ogólne
  const fs=require('node:fs'),path=require('node:path'),szkic=fs.readFileSync(path.join(__dirname,'../../inspekcje/przywroc.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../../inspekcje/i-szkic.js'),'utf8');
  assert.match(szkic,/function offerRestore/);
  assert.match(szkic,/q\.snap && q\.snap\.fl/,'przywracanie z danych raportu w kolejce');
  assert.doesNotMatch(szkic+fs.readFileSync(path.join(__dirname,'../../inspekcje/flush.js'),'utf8'),/fromPdf/,'apka nie czyta PDF (PDF tylko z Worda silnikiem)');
});
// 04/12/2026: Water Feature Checks (Grzegorz „budujemy”): tydzień z kartki – Gemma czyta, apka sprawdza format i przedział, raport = tabela dzień × kolumny
test('Water Feature: 7 dni × 7 kolumn kartki (bez Back Wash i Engineer Name), na start nic nie zaznaczone, zdjęcie kartki wymagane',()=>{
  const t=P.tasks.find(x=>x.id==='EFA-INS-007'),f=P.forms.flush[t.flush],W=f.tydzien;
  assert.equal(t.flush,'WF');assert.ok(!t.cfg);assert.equal(f.taps.length,49);assert.equal(f.groups.length,7);
  assert.deepEqual(W.kolumny.map(c=>c.typ),['tak','tak','tak','ph','ph','temp','tak']);
  assert.ok(!W.kolumny.some(c=>/Back Wash|Engineer/.test(c.kartka)));
  assert.ok(F.start(f).taps.every(x=>x.state===''&&x.note===''));
  const n=P.needsDefault(t);assert.equal(n.f,true);assert.equal(n.q,true);
  assert.deepEqual(F.dni(new Date(2026,11,4),7).map(d=>d.getDate()),[28,29,30,1,2,3,4]);});
test('Water Feature: odczyt Gemmy – Yes/No, pH i brom X.XX 3.00–9.99, temperatura przed kropką 6–20; reszta pusta z „Sprawdź”',()=>{
  const W=P.forms.flush.WF.tydzien,daty=F.dni(new Date(2026,11,4),7);
  const r=F.kartka(W,'Odczyt: [{"date":"01.12.26","c1":"yes","c2":"YES","c3":"maybe","c4":"6.91","c5":"3.4","c6":"10.8","c7":"no"},{"date":"4.12.2026","c4":"2.50","c6":"25"}]',daty);
  assert.deepEqual(r[3].map(x=>x.v),['yes','yes','','6.91','','10','no']);assert.deepEqual(r[3].map(x=>x.sprawdz),[false,false,true,false,true,false,false]);
  assert.ok(r[6].every(x=>x.v===''&&x.sprawdz),'poza przedziałem i braki → puste');assert.ok(r[0].every(x=>x.sprawdz),'dzień bez wiersza → do sprawdzenia');
  assert.equal(F.kartka(W,'nie umiem',daty),null);
  const c=W.kolumny;assert.equal(F.wartosc(c[3],'0.50',false),'0.50');assert.equal(F.wartosc(c[3],'0.50',true),null);assert.equal(F.wartosc(c[3],'6,9',false),null);
  assert.equal(F.wartosc(c[5],'99',false),'99');assert.equal(F.wartosc(c[5],'10.2',false),null);assert.equal(F.wartosc(c[5],'19,9',true),'19');});
test('Water Feature: raport wf-basic – tabela dzień × kolumny, notatka przy pytaniu w szarej ramce, bez nawiasów',()=>{
  const f=P.forms.flush.WF,W=f.tydzien,taps=f.taps.map((nm,i)=>{const c=W.kolumny[i%7];return c.typ==='tak'?{state:i<7?'':'yes',note:''}:{state:'',note:i<7?'':c.typ==='ph'?'7.05':'11'};});
  taps[48]={state:'no',note:'UV lamp off'};
  const d=F.tabela({tydzien:W,daty:['28/11/2026','29/11/2026','30/11/2026','01/12/2026','02/12/2026','03/12/2026','04/12/2026'],taps},'Summary.');
  assert.equal(d.dni.length,7);assert.equal(d.h4,'pH Test');assert.equal(d.dni[0].k1,'');assert.deepEqual([d.dni[6].k1,d.dni[6].k4,d.dni[6].k6,d.dni[6].k7],['Yes','7.05','11','No']);
  assert.deepEqual(d.szare.map(x=>x.tekst),['Summary.','04/12/2026 · UV Steriliser Checks: UV lamp off']);
  const z=new PizZip(OW.bajty(f.wzorBasic));const dt=new Docxtemplater(z,{paragraphLoop:true,linebreaks:true,nullGetter:()=>''});
  dt.render(Object.assign({title:f.title,date:'04/12/2026'},d));const t=text(dt.getZip().file('word/document.xml').asText());
  assert.match(t,/WEEK|Week 28\/11\/2026/);assert.match(t,/04\/12\/2026/);assert.match(t,/7\.05/);assert.doesNotMatch(t,/\{[a-z#\/]/i);});
test('Water Feature: zmiana daty inspekcji – odczyty zostają przy swoich datach; druga kartka nie kasuje odczytów z pierwszej',()=>{
  const W=P.forms.flush.WF.tydzien,fl=F.start(P.forms.flush.WF);
  F.przesun(W,fl,new Date(2026,11,4));fl.taps[0].note='a';fl.taps[42].state='yes';fl.sprawdz={42:1};
  assert.equal(F.przesun(W,fl,new Date(2026,11,4)),null);
  const mapa=F.przesun(W,fl,new Date(2026,11,5)),zd=[{tap:42},{tap:3},{}];F.przesunZdjecia(zd,mapa);
  assert.deepEqual(zd,[{tap:35},{},{}],'zdjęcie idzie za pytaniem; dzień spoza tygodnia → zdjęcie ogólne');
  assert.equal(fl.taps[35].state,'yes','04/12 z dnia 7 na dzień 6');assert.ok(fl.sprawdz[35]&&!fl.sprawdz[42]);
  assert.ok(fl.taps.slice(42).every(x=>x.state===''&&x.note===''),'nowy dzień pusty');assert.ok(!fl.taps.some(x=>x.note==='a'),'28/11 wypada z tygodnia');
  const f2=F.start(P.forms.flush.WF);f2.taps[0].state='yes';f2.taps[3].note='7.05';f2.taps[5].note='99';
  const r=F.scal(W,F.kartka(W,'[{"date":"02.12.26","c1":"no"}]',F.dni(new Date(2026,11,4),7)),f2);
  assert.deepEqual([r[0][0].v,r[0][0].reka,r[0][3].v,r[0][5].v,r[0][5].sprawdz],['yes',true,'7.05','99',false]);
  assert.ok(r[0][1].sprawdz&&r[0][1].v==='');assert.equal(r[4][0].v,'no');});
test('Water Feature: odczyty z innej daty na swoje daty; zmiana daty bez odświeżenia listy też przesuwa',()=>{
  const W=P.forms.flush.WF.tydzien,rp={koniec:Date.UTC(2026,11,4),taps:F.start(P.forms.flush.WF).taps};rp.taps[45].note='7.05';
  F.przesun(W,rp,new Date(2026,11,5));assert.equal(rp.taps[38].note,'7.05','04/12 zostaje 04/12');assert.equal(rp.taps[45].note,'');
  const fl=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../inspekcje/i-flushing.js'),'utf8');
  assert.match(fl,/function flushReport\(w\) \{\s*var F = cur\.type\.flush;\s*OESTFlush\.przesunZdjecia\(photos, OESTFlush\.przesun\(F\.tydzien, fl, w\)\)/);assert.match(fl,/"ionValueChange"\]\.forEach\(function \(ev\) \{ \$\("dzien"\)/);});
test('Water Feature: lista dni zawsze włączona – zapisane „pytania wyłączone” jej nie wyłącza; odczyt kartki jeszcze raz i usługa na czas odczytu',()=>{
  const t=P.tasks.find(x=>x.id==='EFA-INS-007'),fs=require('node:fs'),path=require('node:path'),r=p=>fs.readFileSync(path.join(__dirname,'../..',p),'utf8');
  const gi=localStorage.getItem;localStorage.getItem=k=>k==='oest.ppm.needs'?JSON.stringify({'EFA-INS-007':{q:false}}):null;try{assert.equal(P.needs(t).q,true);}finally{localStorage.getItem=gi;}
  assert.match(r('inspekcje/i-flushing.js'),/if \(F\.tydzien\) fl\.on = true;/);assert.match(r('inspekcje/i-flushing.js'),/\$\("sheetRead"\)\.addEventListener\("click"/);
  assert.match(r('moduly/szkielet/src/ekrany/inspekcja/Formularz.vue'),/id="sheetRead"/);
  assert.match(r('app/android/app/src/main/AndroidManifest.xml'),/android:name="\.ModelService"[\s\S]*foregroundServiceType="specialUse"/);
  assert.match(r('app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt'),/finally \{ if \(fgs\) ModelService\.stop\(\) \}/);});
test('Po „Wyślij” w każdej inspekcji: zamknij zlecenie Vantify / dodaj raport bez zamykania / tylko wyślij (PROD-057)',()=>{
  const fs=require('node:fs'),path=require('node:path'),r=p=>fs.readFileSync(path.join(__dirname,'../..',p),'utf8'),k=r('inspekcje/vantify-klocek.js');
  assert.match(r('inspekcje/i-kolejka.js'),/if \(po\) OESTVantifyKlocek\.poWyslaniu\(it0, mailState\(it0\), function \(\) \{ \$\("finishIns"\)\.click\(\); \}/);
  ['zamknij','dodaj','gotowa','nic'].forEach(v=>assert.match(k,new RegExp("wartosc: '"+v+"'")));
  assert.match(k,/zamknij: v === 'zamknij'/);assert.match(r('app/www/reactive-vantify.js'),/o\.zamknij \? \{ op: 'close'[^}]*\} : \{ op: 'sheet'/);});
// przegląd kodu 07/12/2026, pkt 2: Gemma pisze pH/brom jako liczbę JSON – zero na końcu (7.50, 7.00) nie może zginąć w JSON.parse
test('Water Feature: pH i brom jako liczba z zerem na końcu (7.50, 7.00) przechodzą format X.XX',()=>{
  const W=P.forms.flush.WF.tydzien,daty=F.dni(new Date(2026,11,4),7);
  const r=F.kartka(W,'[{"date":"04.12.26","c1":"yes","c2":"yes","c3":"yes","c4":7.50,"c5":7.00,"c6":12.4,"c7":"yes"}]',daty);
  assert.deepEqual(r[6].map(x=>x.v),['yes','yes','yes','7.50','7.00','12','yes']);
  assert.ok(r[6].every(x=>!x.sprawdz));
});
