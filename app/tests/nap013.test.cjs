// nap013: test poprawki z audytu w app/www/plan-tb.js:169 – planowanie zmiany wołało rAF odłączone od odbiorcy
// ((w.requestAnimationFrame || setTimeout)(fn) bez receivera rzuca w przeglądarce Illegal invocation,
// czeka nie resets się nigdy i ekran przestaje dostawać zdarzenia oest:plan-tb).
// Przy starym kodzie wejdz() rzuca wyjątkiem i ten test by padł.
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/plan-tb.js');

/* telefon: rAF jak w przeglądarce – bez odbiorcy windowa rzuca Illegal invocation */
function telefon(){
  const w={zdarzenia:[],
    addEventListener:()=>{},
    dispatchEvent:e=>{w.zdarzenia.push(e.type);return true;},
    requestAnimationFrame:function(fn){if(this!==w)throw new TypeError('Illegal invocation');fn(16);}};
  delete require.cache[PLIK];global.window=w;require(PLIK);
  return w;
}

test('wejście na ekran wysyła oest:plan-tb – rAF dostaje odbiorcę, nie jest odłączony',()=>{
  const w=telefon();
  w.OESTPlanTB.wejdz();
  assert.deepEqual(w.zdarzenia,['oest:plan-tb']);
});

test('czeka resetuje się po zmianie – kolejne zmiany też wysyłają zdarzenie',()=>{
  const w=telefon();
  w.OESTPlanTB.wejdz();
  w.OESTPlanTB.akcja('zaznacz');
  assert.deepEqual(w.zdarzenia,['oest:plan-tb','oest:plan-tb']);
});