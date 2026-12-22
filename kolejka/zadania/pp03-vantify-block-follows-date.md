# Task pp03 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, point 5): the Vantify job made from an inspection follows a date change of the same inspection

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/vantify-klocek.js`
- `inspekcje/i-kolejka.js`
- `app/tests/flush.test.cjs`
- `quality/required-tests.json`

## Change / create
- `inspekcje/vantify-klocek.js`
- `inspekcje/i-kolejka.js`
- `app/tests/pp03.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
The state "✓ Vantify #nr" of the inspection block is stored in localStorage under `klucz(s)`, which ends with the inspection date (`rrrr-mm-dd`, 10 characters). After the date of the same inspection changes, the button shows "Open Vantify" again and the same job can be created a second time. The fix stores which draft made the job and moves the state to the new date when the date of that same draft changes.

## What to do
- `inspekcje/i-kolejka.js`, the object returned by `stan` in the `OESTVantifyKlocek.init({...})` call: after `zajete: queueing` add a field `szkic` with this value, and a comment line above it `// ta inspekcja w tym terminie (szkic + termin z karty PPM): klucz szkicu sam wraca po wyczyszczeniu, termin odróżnia kolejną inspekcję (pkt 5)`:
  `szkic: cur.mode === "one" && cur.ppm && PPM.stage && (PPM.stage(cur.ppm) || {}).period ? draftKey() + "@" + PPM.stage(cur.ppm).period : ""`. Change nothing else in this file.
- `inspekcje/vantify-klocek.js`:
  - In the header comment add to the `stan()` list: `szkic (szkic + termin PPM: ta inspekcja w tym terminie)`.
  - Change `var o = null, draft = null;` to `var o = null, draft = null, ostatni = '';`.
  - In `zapisz()`, as the first line inside `try {`, add: `if (draft.vantify && s.szkic && !draft.vantify.szkic) draft.vantify.szkic = s.szkic;`.
  - Add the function `przenies(s)` before `render()`:
    `function przenies(s) { if (!on(s)) return; var k = klucz(s), stary = ostatni; ostatni = k; if (!stary || stary === k || stary.slice(0, -10) !== k.slice(0, -10) || !s.szkic) return; try { var t = w.localStorage.getItem(stary), v = t && JSON.parse(t); if (!v || v.szkic !== s.szkic || w.localStorage.getItem(k)) return; w.localStorage.setItem(k, t); w.localStorage.removeItem(stary); } catch (e) { return; } /* blad-ok: unreadable stored job, nothing is moved */ var S = w.OESTSynchronizacja; if (S) S.zmiana('vantify-klocek'); }`
    with this comment line above it: `// zmiana daty w tym samym szkicu (przegląd 07/12/2026, pkt 5) przenosi założone zlecenie pod nową datę; tylko stan założony z tego szkicu, nowa data bez własnego stanu`.
  - In `render()` call `przenies(s);` right after `var s = o.stan(), b = o.$('vtBtn');` and before the line that sets `b.hidden`.
  - In `init(opt)`, after the `vtBtn` listener and before `render();`, add: `var dz = o.$('dzien'); if (dz) ['change', 'ionChange', 'ionValueChange'].forEach(function (ev) { dz.addEventListener(ev, render); });`.
- Create `app/tests/pp03.test.cjs` (`node:test`, `node:assert/strict`, `node:vm`, `node:fs`, `node:path`). It loads `inspekcje/vantify-klocek.js` with `vm.runInNewContext(code, { window: w })`, where `w` has a `localStorage` backed by a `Map` and `OESTReactiveVantify: { state: d => d.vantify && d.vantify.id ? 'open' : 'none', photosMissing: () => false }`. A helper `strona(szkic)` calls `w.OESTVantifyKlocek.init` with: `$` returning fake elements `vtBtn`, `vtHint`, `dzien` (`{ hidden, disabled, textContent, addEventListener() {} }`), `T: pl => pl`, `zbuduj: () => Promise.resolve({})`, `blad: String`, `dzien` formatting a Date as `rrrr-mm-dd`, and `stan` returning `{ typ: { id: 'GEN', flush: { vantify: true } }, tryb: 'one', ppm: { id: 'P1' }, data, szkic, blokada: false, zajete: false }` from a mutable object. Three tests:
  1. stored `oest-vt-P1-2026-12-05` = `{ id: 123, szkic: 'draft_GEN|c@2026-12-10' }`, same szkic, render, then date 2026-12-04 and render: the button text is `✓ Vantify #123` both times, the key is now `oest-vt-P1-2026-12-04` and the old key is gone.
  2. stored job with szkic `draft_GEN|c@2026-12-10`, page szkic `draft_GEN|c@2026-12-17`, date changed to 2026-12-12: the button text is `Open Vantify` and the stored job stays under 2026-12-05.
  3. a stored job without `szkic` is not moved; a job stored under the new date with another szkic is not overwritten.
  Test 1 fails without the change.
- Add `app/tests/pp03.test.cjs` to `quality/required-tests.json` in the same form as the other entries.
- `app/tests/flush.test.cjs` stays as it is and green (it checks the `poWyslaniu` line of `i-kolejka.js`; do not touch that line). Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pp03.test.cjs` passes.
