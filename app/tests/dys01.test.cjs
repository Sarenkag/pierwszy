// dys01: moduł OESTDysk – pięć ścieżek, ścieżka raportu, folder kopii ustawień i przeniesienie starych folderów
// pod „Smart Managed Solutions/OEST App" (raz, ponownie bez zmian, błąd w połowie niczego nie gubi).
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const Dysk=require('../../moduly/dysk/dysk.js');

const FOLDER_MIME='application/vnd.google-apps.folder';

function fakeDrive(){
  const liczby={przesun:0,doKosza:0};
  const rzeczy={};
  let n=0;
  function dodaj(nazwa,parent,mimeType){
    const r={id:'r'+(++n),name:nazwa,parent,mimeType:mimeType||'application/pdf',trashed:false};
    rzeczy[r.id]=r;
    return r;
  }
  function dzieci(parentId){
    const pid=parentId===''?'root':parentId;
    return Object.keys(rzeczy).map(k=>rzeczy[k]).filter(r=>r.parent===pid&&!r.trashed);
  }
  return {
    liczby,rzeczy,dodaj,
    listFiles:parentId=>Promise.resolve(dzieci(parentId).map(r=>({id:r.id,name:r.name,mimeType:r.mimeType,parents:[parentId]}))),
    ensureFolder:(nazwa,parent)=>{
      const istniejacy=dzieci(parent).find(r=>r.name===nazwa);
      return Promise.resolve(istniejacy||dodaj(nazwa,parent===''?'root':parent,FOLDER_MIME));
    },
    folder:id=>rzeczy[id]?Promise.resolve({id:rzeczy[id].id,name:rzeczy[id].name,trashed:rzeczy[id].trashed}):Promise.reject(Error('404: nie znaleziono')),
    przesun:(id,fromId,toId,newName)=>{
      liczby.przesun++;
      const r=rzeczy[id];
      if(!r||r.trashed)return Promise.reject(Error('PRZENIES_NIE_ZNALEZIONO'));
      if(r.parent!==fromId)return Promise.reject(Error('PRZENIES_ZLE_FROM'));
      r.parent=toId;r.name=newName;
      return Promise.resolve({id:r.id});
    },
    doKosza:id=>{liczby.doKosza++;if(rzeczy[id])rzeczy[id].trashed=true;return Promise.resolve({ok:true});}
  };
}
function sciezkaDo(rzeczy,...nazwy){
  let rodzic='root';
  for(const nazwa of nazwy){
    const f=Object.keys(rzeczy).map(k=>rzeczy[k]).find(r=>!r.trashed&&r.parent===rodzic&&r.name===nazwa&&r.mimeType===FOLDER_MIME);
    assert.ok(f,'brak folderu '+nazwa+' pod '+rodzic);
    rodzic=f.id;
  }
  return rodzic;
}
function dzieciDrzema(rzeczy,folderId){
  return Object.keys(rzeczy).map(k=>rzeczy[k]).filter(r=>r.parent===folderId&&!r.trashed);
}
function ilePoNazwie(rzeczy,nazwa){
  return Object.keys(rzeczy).map(k=>rzeczy[k]).filter(r=>r.name===nazwa).length;
}

test('sciezka: pięć ścieżek zawsze jako nowa tablica, nieznany klucz to błąd FOLDER_NAME',()=>{
  assert.deepEqual(Dysk.sciezka('apka'),['Smart Managed Solutions','OEST App']);
  assert.deepEqual(Dysk.sciezka('inspekcje'),['Smart Managed Solutions','OEST App','Inspekcje']);
  assert.deepEqual(Dysk.sciezka('reactive'),['Smart Managed Solutions','OEST App','Reactive']);
  assert.deepEqual(Dysk.sciezka('zdjecia'),['Smart Managed Solutions','OEST App','Zdjęcia']);
  assert.deepEqual(Dysk.sciezka('backup'),['Smart Managed Solutions','OEST App','Backup']);
  Dysk.sciezka('apka').push('X');
  assert.deepEqual(Dysk.sciezka('apka'),['Smart Managed Solutions','OEST App']);
  assert.throws(()=>Dysk.sciezka('czymkolwiek'),e=>e instanceof Error&&e.message==='FOLDER_NAME');
});

test('raport: ścieżka Tower A dostaje Inspekcje przed sobą, Reactive pozostaje bez zmian',()=>{
  assert.deepEqual(Dysk.raport(['Tower A','PPM','2026-12']),['Inspekcje','Tower A','PPM','2026-12']);
  const reactive=['Reactive','BOT STOP','2026-12'];
  assert.deepEqual(Dysk.raport(reactive),reactive);
});

test('przenies: stare foldery lądują pod OEST App z id na miejscu, drugie uruchomienie nic nie robi',async()=>{
  const d=fakeDrive();
  const raporty=d.dodaj('OEST Raporty','root',FOLDER_MIME);
  const tower=d.dodaj('Tower A',raporty.id,FOLDER_MIME);
  const plikTower=d.dodaj('raport-tower.pdf',tower.id);
  const reactive=d.dodaj('Reactive',raporty.id,FOLDER_MIME);
  const plikReactive=d.dodaj('reactive.pdf',reactive.id);
  const bot=d.dodaj('BOT STOP lista.pdf',raporty.id);
  const zwykly=d.dodaj('zwykly.pdf',raporty.id);
  const zdjecia=d.dodaj('OEST Zdjęcia','root',FOLDER_MIME);
  const plikZdjecia=d.dodaj('zdj1.jpg',zdjecia.id);
  const dane=d.dodaj('OEST – dane','root',FOLDER_MIME);
  const plikDane=d.dodaj('dane.json',dane.id);
  const backup=d.dodaj('OEST Backup','root',FOLDER_MIME);
  const plikKopii=d.dodaj('kopia.json',backup.id);
  const cele=new Map([
    [plikTower.id,['Smart Managed Solutions','OEST App','Inspekcje','Tower A']],
    [plikReactive.id,['Smart Managed Solutions','OEST App','Reactive']],
    [bot.id,['Smart Managed Solutions','OEST App','Reactive']],
    [zwykly.id,['Smart Managed Solutions','OEST App','Inspekcje']],
    [plikZdjecia.id,['Smart Managed Solutions','OEST App','Zdjęcia']],
    [plikDane.id,['Smart Managed Solutions','OEST App','Backup']],
    [plikKopii.id,['Smart Managed Solutions','OEST App','Backup']]
  ]);
  await Dysk.przenies(d);
  assert.deepEqual(dzieciDrzema(d.rzeczy,'root').map(r=>r.name),['Smart Managed Solutions']);
  const apka=sciezkaDo(d.rzeczy,'Smart Managed Solutions','OEST App');
  assert.deepEqual(dzieciDrzema(d.rzeczy,apka).map(r=>r.name).sort(),['Backup','Inspekcje','Reactive','Zdjęcia']);
  assert.equal(d.rzeczy[raporty.id].name,'Inspekcje');
  assert.equal(d.rzeczy[reactive.id].name,'Reactive');
  assert.equal(d.rzeczy[dane.id].name,'Backup');
  assert.equal(d.rzeczy[backup.id].trashed,true);
  for(const [id,sciezkaPliku] of cele){
    assert.ok(d.rzeczy[id],'zgubiono '+id);
    assert.equal(d.rzeczy[id].parent,sciezkaDo(d.rzeczy,...sciezkaPliku),id+' nie tam, gdzie trzeba');
  }
  ['raport-tower.pdf','reactive.pdf','BOT STOP lista.pdf','zwykly.pdf','zdj1.jpg','dane.json','kopia.json'].forEach(n=>assert.equal(ilePoNazwie(d.rzeczy,n),1));
  assert.equal(Object.keys(d.rzeczy).length,15);
  assert.equal(d.liczby.doKosza,1);
  d.liczby.przesun=0;d.liczby.doKosza=0;
  await Dysk.przenies(d);
  assert.equal(d.liczby.przesun,0);
  assert.equal(d.liczby.doKosza,0);
  assert.equal(Object.keys(d.rzeczy).length,15);
});

test('przenies: istniejący folder o tej samej nazwie scala się bez drugiej kopii',async()=>{
  const d=fakeDrive();
  const sms=d.dodaj('Smart Managed Solutions','root',FOLDER_MIME);
  const apka=d.dodaj('OEST App',sms.id,FOLDER_MIME);
  const inspekcje=d.dodaj('Inspekcje',apka.id,FOLDER_MIME);
  const istniejacy=d.dodaj('istniejacy.pdf',inspekcje.id);
  const raporty=d.dodaj('OEST Raporty','root',FOLDER_MIME);
  const nowy=d.dodaj('nowy.pdf',raporty.id);
  await Dysk.przenies(d);
  assert.equal(ilePoNazwie(d.rzeczy,'Inspekcje'),1);
  assert.equal(istniejacy.parent,inspekcje.id);
  assert.equal(nowy.parent,inspekcje.id);
  assert.equal(d.rzeczy[raporty.id].trashed,true);
  await Dysk.przenies(d);
  assert.equal(nowy.parent,inspekcje.id);
});

test('przenies: błąd w połowie niczego nie gubi, kolejne uruchomienie kończy przeniesienie',async()=>{
  const d=fakeDrive();
  const raporty=d.dodaj('OEST Raporty','root',FOLDER_MIME);
  const plikRaportu=d.dodaj('raport.pdf',raporty.id);
  const zdjecia=d.dodaj('OEST Zdjęcia','root',FOLDER_MIME);
  const plikZdjecia=d.dodaj('zdj2.jpg',zdjecia.id);
  const dane=d.dodaj('OEST – dane','root',FOLDER_MIME);
  const plikDane=d.dodaj('dane2.json',dane.id);
  const start=Object.keys(d.rzeczy).length;
  const prawdziwyPrzesun=d.przesun;
  d.przesun=(id,fromId,toId,newName)=>newName==='Zdjęcia'?Promise.reject(Error('429')):prawdziwyPrzesun(id,fromId,toId,newName);
  await assert.rejects(()=>Dysk.przenies(d));
  d.przesun=prawdziwyPrzesun;
  await Dysk.przenies(d);
  assert.equal(Object.keys(d.rzeczy).length,start+2);
  assert.equal(d.rzeczy[plikRaportu.id].parent,sciezkaDo(d.rzeczy,'Smart Managed Solutions','OEST App','Inspekcje'));
  assert.equal(d.rzeczy[plikZdjecia.id].parent,sciezkaDo(d.rzeczy,'Smart Managed Solutions','OEST App','Zdjęcia'));
  assert.equal(d.rzeczy[plikDane.id].parent,sciezkaDo(d.rzeczy,'Smart Managed Solutions','OEST App','Backup'));
  assert.deepEqual(dzieciDrzema(d.rzeczy,'root').map(r=>r.name),['Smart Managed Solutions']);
  await Dysk.przenies(d);
  assert.equal(Object.keys(d.rzeczy).length,start+2);
});

test('folderKopii: puste id i kosz dają Backup, dobry folder zostaje, inny błąd dochodzi',async()=>{
  const d=fakeDrive();
  const pusta=await Dysk.folderKopii(d,'');
  assert.equal(pusta.name,'Backup');
  assert.equal(d.rzeczy[pusta.id].name,'Backup');
  assert.equal(d.rzeczy[pusta.id].parent,sciezkaDo(d.rzeczy,'Smart Managed Solutions','OEST App'));
  const doKosza=d.dodaj('StaraKopia','root',FOLDER_MIME);
  d.doKosza(doKosza.id);
  const zKosza=await Dysk.folderKopii(d,doKosza.id);
  assert.equal(zKosza.id,pusta.id);
  assert.equal(zKosza.name,'Backup');
  const brak=await Dysk.folderKopii(d,'nie ma');
  assert.equal(brak.id,pusta.id);
  const dobry=d.dodaj('MojaKopia','root',FOLDER_MIME);
  const wybrany=await Dysk.folderKopii(d,dobry.id);
  assert.deepEqual(wybrany,{id:dobry.id,name:'MojaKopia'});
  d.folder=()=>Promise.reject(Error('500 internal'));
  await assert.rejects(()=>Dysk.folderKopii(d,'cokolwiek'),e=>/500/.test(e.message));
});

// dys02: adapter Google (prawdziwe createGoogle z app/www/settings-google.js, fake fetch zapamiętujący adres, metodę i ciało) –
// przesun, doKosza, orderBy w ensureFolder i złe id odrzucane przed wysłaniem żądania.
const {createGoogle}=require('../www/settings-google.js');
function adapterGoogle(odpowiedz){
  const calls=[];
  const g=createGoogle({account:()=>({email:'oest@example.com'}),login:async()=>({email:'oest@example.com',token:'t1'}),
    fetch:(url,o)=>{calls.push({url:url,method:(o&&o.method)||'GET',body:o&&o.body});return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve(odpowiedz||{})});}});
  return {g:g,calls:calls,polaczony:g.connect('drive')};
}

test('przesun: PATCH z addParents, removeParents, polami i nową nazwą w ciele',async()=>{
  const a=adapterGoogle({id:'x1',name:'Nowa nazwa',parents:['to1']});
  await a.polaczony;
  await a.g.przesun('x1','from1','to1','Nowa nazwa');
  assert.equal(a.calls.length,1);
  const c=a.calls[0],u=new URL(c.url);
  assert.equal(c.method,'PATCH');
  assert.equal(u.origin+u.pathname,'https://www.googleapis.com/drive/v3/files/x1');
  assert.equal(u.searchParams.get('addParents'),'to1');
  assert.equal(u.searchParams.get('removeParents'),'from1');
  assert.equal(u.searchParams.get('fields'),'id,name,parents');
  assert.deepEqual(JSON.parse(c.body),{name:'Nowa nazwa'});
});

test('przesun bez nazwy: to samo żądanie z pustym ciałem',async()=>{
  const a=adapterGoogle({id:'x1'});
  await a.polaczony;
  await a.g.przesun('x1','from1','to1');
  assert.equal(a.calls.length,1);
  assert.equal(a.calls[0].method,'PATCH');
  assert.deepEqual(JSON.parse(a.calls[0].body),{});
});

test('doKosza: PATCH z trashed true, nigdy DELETE',async()=>{
  const a=adapterGoogle({id:'f9'});
  await a.polaczony;
  await a.g.doKosza('f9');
  assert.equal(a.calls.length,1);
  assert.equal(a.calls[0].method,'PATCH');
  assert.equal(new URL(a.calls[0].url).pathname,'/drive/v3/files/f9');
  assert.deepEqual(JSON.parse(a.calls[0].body),{trashed:true});
});

test('ensureFolder: szuka z orderBy=createdTime, żeby dwa urządzenia wzięły starszy folder',async()=>{
  const a=adapterGoogle({files:[{id:'f1',name:'Reactive'}]});
  await a.polaczony;
  const r=await a.g.ensureFolder('Reactive','apka1');
  assert.equal(a.calls.length,1);
  assert.equal(new URL(a.calls[0].url).searchParams.get('orderBy'),'createdTime');
  assert.deepEqual(r,{id:'f1',name:'Reactive'});
});

test('przesun: złe id kończy się błędem FILE_ID przed jakimkolwiek żądaniem',async()=>{
  const a=adapterGoogle({});
  await a.polaczony;
  const zle=[['złe id','to1','from1'],['x1','złe id','to1'],['x1','to1','złe/id']];
  for(const [i,f,t] of zle)await assert.rejects(()=>a.g.przesun(i,f,t),e=>e instanceof Error&&e.message==='FILE_ID');
  assert.equal(a.calls.length,0);
});

// dys05: zdjęcia po synchronizacji leżą pod „Smart Managed Solutions/OEST App/Zdjęcia" (ścieżka z moduly/dysk),
// stare rootId i rootName z ustawień nie są używane, a druga synchronizacja nie pyta o folder główny ponownie.
const Zdjecia=require('../../moduly/zdjecia/zdjecia.js');
const MB=1024*1024;

function fakeStore(ustawienia){
  const rows=new Map(); let saved=Object.assign({},ustawienia),n=0; const clock={t:Date.UTC(2026,10,1,10)};
  const deps={
    db:{all:async()=>[...rows.values()].map(x=>({...x})),get:async id=>rows.has(id)?{...rows.get(id)}:undefined,put:async r=>{rows.set(r.id,{...r});},del:async id=>{rows.delete(id);}},
    settings:{load:()=>saved,save:s=>{saved=s;}},
    compress:async file=>({blob:{size:file.size,type:'image/jpeg'},width:10,height:10}),
    wifi:()=>true,now:()=>(clock.t+=1000),id:()=>'p'+(++n)
  };
  return {store:Zdjecia.createStore(deps),rows,getSettings:()=>saved};
}
function dyskZdjec(){
  const d=fakeDrive();
  d.upload=async(parent,nazwa)=>({id:d.dodaj(nazwa,parent).id});
  d.remove=async id=>{delete d.rzeczy[id];};
  return d;
}

test('dys05: zdjęcie po synchronizacji leży pod Smart Managed Solutions / OEST App / Zdjęcia / miesiąc / dzień / kategoria',async()=>{
  const {store,rows,getSettings}=fakeStore();
  await store.save({size:MB},{category:'Flushing',code:'TB',when:new Date(2026,10,8,9,0)});
  const d=dyskZdjec();
  assert.strictEqual((await store.sync(d)).sent,1);
  const r=[...rows.values()][0];
  assert.deepStrictEqual(r.folder,['2026-11','08','Flushing']);
  assert.equal(d.rzeczy[r.driveId].parent,sciezkaDo(d.rzeczy,'Smart Managed Solutions','OEST App','Zdjęcia',...r.folder));
  assert.ok(getSettings().rootId,'id folderu Zdjęcia zapisane w ustawieniach');
});

test('dys05: ustawienia ze starym rootId i rootName (bez rootPath) nie używają starego id',async()=>{
  const {store,rows,getSettings}=fakeStore({rootId:'staryFolder',rootName:'OEST Zdjęcia'});
  await store.save({size:MB},{category:'Flushing',code:'TB',when:new Date(2026,10,8,9,0)});
  const d=dyskZdjec();
  assert.strictEqual((await store.sync(d)).sent,1);
  const r=[...rows.values()][0];
  assert.equal(d.rzeczy[r.driveId].parent,sciezkaDo(d.rzeczy,'Smart Managed Solutions','OEST App','Zdjęcia',...r.folder),'zdjęcie pod nową ścieżką, nie pod starym folderem');
  assert.ok(getSettings().rootId&&getSettings().rootId!=='staryFolder','zapisano nowe id folderu głównego');
  assert.equal('rootName' in getSettings(),false,'dawne rootName znika z ustawień przy odczycie');
});

test('dys05: druga synchronizacja z zapisanym id nie pyta o folder główny ponownie',async()=>{
  const {store}=fakeStore();
  await store.save({size:MB},{category:'ATS',code:'ATS-1',when:new Date(2026,10,8,9,0)});
  const d=dyskZdjec();
  await store.sync(d);
  const ens=d.ensureFolder; let pytan=0;
  d.ensureFolder=(nazwa,parent)=>{if(nazwa==='Smart Managed Solutions')pytan++;return ens(nazwa,parent);};
  await store.save({size:MB},{category:'ATS',code:'ATS-2',when:new Date(2026,10,8,10,0)});
  assert.strictEqual((await store.sync(d)).sent,1);
  assert.strictEqual(pytan,0,'folder główny zapamiętany w ustawieniach');
});