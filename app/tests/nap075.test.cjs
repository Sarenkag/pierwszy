// nap075: poprawka z audytu w moduly/synchronizacja/synchronizacja.js – lista folderu na Dysku to metadane, nie ruch:
// nie obciąża dziennego limitu 50 MB; w liczniku zostają tylko bajty wysłanych i pobranych danych
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const S=require('../../moduly/synchronizacja/synchronizacja.js');

const TERAZ=Date.parse('2026-12-15T10:00:00Z');
// fałszywa baza (IndexedDB) i Dysk: zapisy pod kluczem 'ruch' to licznik dziennego limitu, wysłanie złapie rozmiar pliku
function srodowisko(listFiles, downloadFile){
  const stan={},licznik=[],wyslanie={bajty:0};
  const G={ready:async()=>true,background:f=>f(),folders:async()=>[{id:'f1',name:'OEST – dane'}],listFiles,
    uploadFile:async(f,n,b)=>{wyslanie.bajty=b.size;return {id:'d1',modifiedTime:'2026-12-15T10:00:00Z',md5Checksum:'x',size:b.size};},
    updateFile:async()=>({id:'d1'}),downloadFile,removeFile:async()=>{},createFolder:async()=>({id:'f1'}),
    ensureFolder:async()=>({id:'p1'}),findFile:async()=>null};
  const api=S.create({google:()=>G,konto:()=>'jan@oest.pl',teraz:()=>TERAZ,pozniej:(f,ms)=>setTimeout(f,ms),
    przestan:t=>clearTimeout(t),zmienione:()=>{},
    baza:()=>Promise.resolve({transaction(){
      const s={get:k=>Promise.resolve(stan[k]),put:(v,k)=>{stan[k]=v;if(k==='ruch')licznik.push(v.b);}};
      const t={objectStore:()=>s};Promise.resolve().then(()=>t.oncomplete&&t.oncomplete());return t;
    }})});
  api.zarejestruj('test',{odczyt:async()=>({a:1}),zapis:async()=>{}});
  return {api,licznik,wyslanie};
}

test('lista folderu nie obciąża dziennego limitu: w liczniku tylko bajty wysłanego dokumentu',async()=>{
  const s=srodowisko(async()=>[],async()=>new Uint8Array(0));
  await s.api.teraz();
  assert.deepStrictEqual(s.licznik,[s.wyslanie.bajty],'bez pozycji za listę folderu');
  assert.strictEqual(s.api.blad(),'');
});

test('pobranie i wysłanie danych nadal liczą się do dziennego limitu',async()=>{
  const zd=new Uint8Array(Buffer.from(JSON.stringify({v:1,r:{a:{h:'x',t:2000000,n:5,w:{a:1}}},p:{}})));
  const s=srodowisko(async()=>[{id:'d1',name:'test.json',mimeType:'application/json',modifiedTime:'2026-12-15T10:00:00Z',md5Checksum:'x',size:zd.length}],async()=>zd);
  await s.api.teraz();
  assert.strictEqual(s.licznik.reduce(function (a,b){ return a+b; },0),zd.length+s.wyslanie.bajty,'pobrane + wysłane bajty, bez metadanych listy');
  assert.strictEqual(s.api.blad(),'');
});
