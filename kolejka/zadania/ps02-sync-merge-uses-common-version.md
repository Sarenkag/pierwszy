# Task ps02 (Grzegorz 22/12/2026: "1 tak" (PR 289 points 1 and 7 split into small queue tasks; Claude reviews all before merge)): the record merge uses the common version and merges field by field

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/ps01.test.cjs`
- `quality/required-tests.json`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/ps02.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
Task ps01 added `scalPola`. Now `scal(meta, lok, zd)` gets two more arguments: `baza` (records of the Drive document from this device's previous sync: `{ key: { h, w } }`) and `teraz` (ms). When a record changed on both sides since `baza`, it is merged field by field and the result is newer than both. Callers that pass no `baza` behave as before.

## What to do
- In `synchronizacja.js` replace the whole `scal` function and the comment block above it (from `/* Serce synchronizacji (bez sieci, do testów)` to the end of `scal`) with exactly this code (each line below is one line of code: copy the text between the backticks, keeping its spaces)

`  /* Serce synchronizacji (bez sieci, do testów): meta = wpisy tego urządzenia, lok = zakodowane wartości, zd = dokument z Dysku,`
`     baza = rekordy dokumentu z Dysku z poprzedniej synchronizacji tego urządzenia (wspólna wersja do scalania po polach), teraz = ms.`
`     Zwraca: doLokalnie { klucz: wartość|null }, przyjmij { klucz: wpis } (meta po zapisie lokalnym), zdalny (nowy dokument), zmienZdalny. */`
`  function scal(meta, lok, zd, baza, teraz) {`
`    var klucze = {}, doLokalnie = {}, przyjmij = {}, nowe = {}, zmien = false;`
`    baza = baza || {};`
`    Object.keys(meta).forEach(function (k) { klucze[k] = 1; }); Object.keys(zd.r || {}).forEach(function (k) { klucze[k] = 1; });`
`    Object.keys(klucze).forEach(function (k) {`
`      var L = meta[k], R = (zd.r || {})[k], B = baza[k];`
`      // zmiana po obu stronach od wspólnej wersji: scalenie po polach, wynik nowszy od obu`
`      if (L && R && !L.u && !R.u && !rowne(R, L) && B && !B.u && B.w !== undefined && R.w !== undefined && lok[k] !== undefined && L.h !== B.h && R.h !== B.h) {`
`        var m = scalPola(B.w, lok[k], R.w, !wygrywa(R, L)), e = wpisZ(m, Math.max(teraz || 0, L.t + 1, R.t + 1));`
`        nowe[k] = e; zmien = true;`
`        if (e.h !== L.h) doLokalnie[k] = m; else przyjmij[k] = wpis(e);`
`        return;`
`      }`
`      if (R && (!L || (!rowne(R, L) && wygrywa(R, L)))) { // nowsza zmiana z innego urządzenia`
`        nowe[k] = R;`
`        if (R.u) { if (L && !L.u) doLokalnie[k] = null; else przyjmij[k] = wpis(R); }`
`        else if (R.w !== undefined) doLokalnie[k] = R.w;`
`      } else if (L && (!R || !rowne(R, L))) { // nowsza zmiana tutaj (albo Dysk jeszcze jej nie ma)`
`        var e2 = wpis(L); if (!L.u) e2.w = lok[k];`
`        nowe[k] = e2; zmien = true;`
`      } else if (L && R) { // ta sama treść: wspólny, późniejszy czas`
`        var t = Math.max(L.t, R.t);`
`        nowe[k] = R.t === t ? R : Object.assign({}, R, { t: t });`
`        if (R.t !== t) zmien = true;`
`        if (L.t !== t) przyjmij[k] = Object.assign(wpis(L), { t: t });`
`      }`
`    });`
`    return { doLokalnie: doLokalnie, przyjmij: przyjmij, zdalny: { v: 1, r: nowe, p: Object.assign({}, zd.p) }, zmienZdalny: zmien };`
`  }`

- The existing call `scal(st.r, lok, zd)` in `jeden` stays unchanged in this task (task ps03 passes the new arguments).
- Create `app/tests/ps02.test.cjs` with the same requires as `app/tests/ps01.test.cjs` and a helper `const w = v => ({ h: S.stabilny(v), t: 0, n: S.stabilny(v).length, w: v });`. Tests:
  1. `b={pole:'stare',inne:1}`, `L=Object.assign(w({pole:'tutaj',inne:1}),{t:100})`, `R=Object.assign(w({pole:'tam',inne:1}),{t:200})`; `S.scal({k:{h:L.h,t:L.t,n:L.n}},{k:L.w},{v:1,r:{k:R},p:{}},{k:w(b)},300).doLokalnie.k` deep-equals `{pole:'tam',inne:1}`.
  2. different fields: base `{a:'',b:''}`, here `{a:'yes',b:''}` (t 100), there `{a:'',b:'no'}` (t 200): `doLokalnie.k` is `{a:'yes',b:'no'}`, `zmienZdalny` is true and `zdalny.r.k.t` is 300.
  3. without the fourth argument the newer whole record wins as before: `doLokalnie.k` is `{a:'',b:'no'}`.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.
- Do not change any other file. Keep every other function as it is.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/ps02.test.cjs` passes, and `app/tests/synchronizacja.test.cjs` passes unchanged.
