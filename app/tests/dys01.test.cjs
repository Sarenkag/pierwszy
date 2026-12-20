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