// nap041: test poprawek z audytu w moduly/wiedza/wiedza.js – importJSON odrzuca zły JSON promise'em (nie rzutem synchronicznym) i csv nie oddaje formuły arkuszowi
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const W=require(require.resolve('../../moduly/wiedza/wiedza.js'));
function nowa(){return W.create({magazyn:W.magazynPamiec()});}
test('importJSON: zły JSON to odrzucony promise, a zapisane obiekty zostają',async()=>{
  const w=nowa();
  await w.zapisz({kod:'B-UG',typ:'budynek',nazwa:'Budynek'});
  const blad=await w.importJSON('{"obiekty":').then(function(){return null;},function(e){return e;});
  assert.ok(blad,'importJSON oddaje odrzucony promise zamiast rzucić synchronicznie');
  assert.equal(blad.code,'WIEDZA_IMPORT_FORMAT');
  assert.equal((await w.lista()).length,1,'stan po błędnym imporcie jest nietknięty');
});
test('csv: pola zaczynające się od =, +, - i @ nie są formułą w arkuszu',async()=>{
  const w=nowa();
  await w.zapisz({kod:'B-UG',typ:'budynek',nazwa:'Budynek'});
  await w.zapisz({kod:'K-ROWNA',typ:'klucz',nazwa:'=1+1',miejsce:'B-UG'});
  await w.zapisz({kod:'K-MAJONEZ',typ:'klucz',nazwa:'@Mike',miejsce:'B-UG',notatka:'+SUM(A1)',zrodlo:'-2'});
  const t=await w.csv();
  assert.ok(t.obiekty.indexOf("'=1+1")>=0,'„=” zamienia się w tekst');
  assert.ok(t.obiekty.indexOf("'@Mike")>=0,'„@” zamienia się w tekst');
  assert.ok(t.obiekty.indexOf("'+SUM(A1)")>=0,'„+” zamienia się w tekst');
  assert.ok(t.obiekty.indexOf("'-2")>=0,'„-” zamienia się w tekst');
});