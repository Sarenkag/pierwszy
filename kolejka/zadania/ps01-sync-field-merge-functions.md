# Task ps01 (Grzegorz 22/12/2026: "1 tak" (PR 289 points 1 and 7 split into small queue tasks; Claude reviews all before merge)): field-level merge functions for the sync (no caller yet)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `quality/required-tests.json`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/ps01.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
When the same record was changed on two devices, the sync keeps only the newer whole record, so the other device's change is lost. This task adds the pure merge functions only; task ps02 calls them.

## What to do
- In `moduly/synchronizacja/synchronizacja.js`, directly above the comment block that starts `/* Serce synchronizacji (bez sieci, do testów)`, insert exactly this code (each line below is one line of code: copy the text between the backticks, keeping its spaces)

`  // ---------- scalanie po polach (przegląd 07/12/2026, pkt 7): ten sam rekord zmieniony na dwóch urządzeniach ----------`
`  // b = wersja, którą oba urządzenia ostatnio miały wspólnie (ostatni znany stan Dysku), l = tutaj, r = z innego urządzenia.`
`  // Pole zmienione tylko po jednej stronie bierze tę zmianę; to samo pole zmienione po obu stronach – nowsza zmiana (lWygrywa).`
`  // Obiekty – po kluczach; tablice elementów z niepowtarzalną tożsamością (id, zid – zdjęcia, questionId – pytania) – po niej (kolejność też względem bazy); tablice bez tożsamości (odpowiedzi`
`  // na pytania: pozycja = pytanie) tej samej długości – po pozycji; tablice z tożsamością tylko u części elementów i pliki ($oest…) – w całości.`
`  function zwykly(v) { return !!v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).some(function (k) { return k.charAt(0) === '$'; }); }`
`  function tozsamosc(x) {`
`    if (!x || typeof x !== 'object' || Array.isArray(x)) return null;`
`    var k = ['id', 'zid', 'questionId'].filter(function (y) { return typeof x[y] === 'string' || typeof x[y] === 'number'; })[0];`
`    return k ? k + ':' + x[k] : null;`
`  }`
`  // po tożsamości tylko, gdy każdy element ją ma i żadna się nie powtarza (wspólne pole relacji, np. shiftId, nie jest tożsamością)`
`  function zIdami(a) { if (!Array.isArray(a)) return false; var byl = {}; return a.every(function (x) { var t = tozsamosc(x); if (t === null || byl[t]) return false; byl[t] = 1; return true; }); }`
`  function bezIdow(a) { return Array.isArray(a) && a.every(function (x) { return tozsamosc(x) === null; }); }`
`  function scalPola(b, l, r, lWygrywa) {`
`    var sl = stabilny(l), sr = stabilny(r), sb = stabilny(b);`
`    if (sl === sr || sr === sb) return l;`
`    if (sl === sb) return r;`
`    if (zwykly(b) && zwykly(l) && zwykly(r)) {`
`      var o = {}, k = {};`
`      [b, l, r].forEach(function (x) { Object.keys(x).forEach(function (y) { k[y] = 1; }); });`
`      Object.keys(k).forEach(function (y) { var v = scalPola(b[y], l[y], r[y], lWygrywa); if (v !== undefined) o[y] = v; });`
`      return o;`
`    }`
`    if (zIdami(b) && zIdami(l) && zIdami(r)) {`
`      var mapa = function (a) { var m = {}; a.forEach(function (x) { m[tozsamosc(x)] = x; }); return m; };`
`      var mb = mapa(b), ml = mapa(l), mr = mapa(r), out = [], byl = {};`
`      // kolejność też po bazie: przestawiona tylko po jednej stronie – bierze tę stronę; po obu – nowsza zmiana`
`      var przestawiona = function (a, ma) { return a.map(tozsamosc).filter(function (t) { return t in mb; }).join('\n') !== b.map(tozsamosc).filter(function (t) { return t in ma; }).join('\n'); };`
`      var pl = przestawiona(l, ml), pr = przestawiona(r, mr), lPierwsza = pl && !pr ? true : pr && !pl ? false : lWygrywa;`
`      (lPierwsza ? l.concat(r) : r.concat(l)).forEach(function (x) {`
`        var id = tozsamosc(x); if (byl[id]) return; byl[id] = 1;`
`        var v = scalPola(mb[id], ml[id], mr[id], lWygrywa); if (v !== undefined && v !== null) out.push(v);`
`      });`
`      return out;`
`    }`
`    if (bezIdow(b) && bezIdow(l) && bezIdow(r) && l.length === b.length && r.length === b.length) return l.map(function (x, i) { return scalPola(b[i], x, r[i], lWygrywa); });`
`    return lWygrywa ? l : r;`
`  }`
`  function wpisZ(v, t) { var s = stabilny(v); return { h: odcisk(s), t: t, n: s.length, w: v }; }`

- Add `scalPola: scalPola` to the object returned at the end of the file (after `scal: scal`).
- Create `app/tests/ps01.test.cjs` (`node:test`, `node:assert/strict`; `const S = require('../../moduly/synchronizacja/synchronizacja.js')`; first require `../../moduly/narzedzia/narzedzia.js` as `app/tests/synchronizacja.test.cjs` does). Tests on `S.scalPola(b, l, r, lWygrywa)`:
  1. `b={a:'',b:''}`, `l={a:'yes',b:''}`, `r={a:'',b:'no'}` gives `{a:'yes',b:'no'}`.
  2. the same field changed on both sides: `b={p:'old'}`, `l={p:'here'}`, `r={p:'there'}`: `lWygrywa=false` gives `{p:'there'}`, `true` gives `{p:'here'}`.
  3. photos by `zid`: `b={photos:[{zid:'a',tap:1},{zid:'b',tap:2}]}`, `l={photos:[{zid:'b',tap:2},{zid:'c',tap:3}]}`, `r={photos:[{zid:'a',tap:5},{zid:'b',tap:2}]}`, `lWygrywa=false`: photo `b` keeps `tap:2`, photo `c` is there, and every `a` has `tap:5`.
  4. questions by `questionId` reordered only on `l`: `b={items:[A,B]}`, `l={items:[B,A]}`, `r={items:[{questionId:'a',default:'fail'},B]}` with `A={questionId:'a',default:'pass'}`, `B={questionId:'b',default:'pass'}`, `lWygrywa=false`: order `['b','a']` and `a` has `default:'fail'`.
  5. a shared field `shiftId` is not an identity: `b={history:[h0]}`, `l={history:[h0,h1]}`, `r={history:[h0,h2]}` (all with `shiftId:'s'`): result `history[0]` equals `h0`.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.
- Do not change any other file. Keep every other function as it is.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/ps01.test.cjs` passes.
