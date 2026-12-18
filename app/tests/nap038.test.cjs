// nap038: test poprawki z audytu w moduly/nowosci/nowosci.js – chwilowy błąd pobrania kanału ofert pracy nie kasuje zapisanych ofert (lista była rzucana na [] przed przywróceniem zapisanych pozycji z pamięci)
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const MODUL=require.resolve('../../moduly/nowosci/nowosci.js');
/* próbki (sample RSS): kanał wiadomości + kanał ofert pracy Teamtailor (miasto w tt:city, jak w prawdziwym feedzie) */
const PRACA='https://smartmanagedsolutions-1734694596.teamtailor.com/jobs.rss';
const OFERTA=(tytul,url,miasto)=>'<item><title>'+tytul+'</title><link>https://smartmanagedsolutions.teamtailor.com/jobs/'+url+'</link><tt:city>'+miasto+'</tt:city><pubDate>Mon, 14 Dec 2026 08:00:00 GMT</pubDate></item>';
const RSS_PRACA='<?xml version="1.0"?><rss version="2.0"><channel><title>Smart</title>'+
  OFERTA('Developer','1','Birmingham')+OFERTA('Tester','2','London')+OFERTA('Cleaner','3','Coventry')+
  '</channel></rss>';
const RSS_NEWS='<?xml version="1.0"?><rss version="2.0"><channel><title>N</title><item><title>Tower</title><link>https://news.google.com/1</link><source>PIC</source><pubDate>Mon, 14 Dec 2026 08:00:00 GMT</pubDate></item></channel></rss>';
/* DOMParser w pamięci: wystarcza do próbek RSS wyżej */
function Parser(){this.parseFromString=function(s){return{getElementsByTagName:function(n){
  if(n==='item'){var out=[],re=/<item>([\s\S]*?)<\/item>/g,m;while((m=re.exec(String(s))))out.push(el(m[1]));return out;}
  if(n==='parsererror')return[];
  if(n==='channel')return String(s).indexOf('<channel>')>=0?[{}]:[];
  return[];}};};}
function el(inner){return{getElementsByTagName:function(tag){var m=inner.match(new RegExp('<'+tag+'>([\\s\\S]*?)<\\/'+tag+'>'));return m?[{textContent:m[1]}]:[];}};}
test('chwilowy błąd kanału ofert pracy: zapisane oferty nie znikają',async()=>{
  const store={};
  const odpowiedz=ciazo=>Promise.resolve({ok:true,text:()=>Promise.resolve(ciazo)});
  const w={DOMParser:Parser,localStorage:{getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v);}},
    OESTNarzedzia:{online:()=>true},fetch:u=>odpowiedz(u===PRACA?RSS_PRACA:RSS_NEWS)};
  delete require.cache[MODUL];global.window=w;require(MODUL);
  const N=global.window.OESTNowosci;
  await N.load(); // pierwsze pobranie: zapisuje oferty pracy (Birmingham + Midlands)
  w.fetch=u=>u===PRACA?Promise.reject(Error('NEWS_NET')):odpowiedz(RSS_NEWS);
  const out=await N.load(true); // wymuszone odświeżenie, kanał pracy pada
  assert.equal(out.items.filter(function(x){return x.praca;}).length,2,'zapisane oferty pracy zostają po chwilowym błędzie');
  assert.equal(out.jobs.n,3,'wiersz zbiorczy ofert pozostaje');
});