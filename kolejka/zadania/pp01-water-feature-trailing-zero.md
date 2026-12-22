# Task pp01 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, point 2): Water Feature sheet reading keeps pH and bromine with a trailing zero

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/flush.js`
- `app/tests/flush.test.cjs`
- `quality/required-tests.json`

## Change / create
- `inspekcje/flush.js`
- `app/tests/pp01.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
The model that reads the paper sheet answers with a JSON array. When it writes pH or bromine as a JSON number (`7.50`, `7.00`), `JSON.parse` turns it into `7.5` or `7`, and the check for the format X.XX then leaves the field empty with "Sprawdź". The fix turns every decimal number in the answer into text before `JSON.parse`.

## What to do
- `inspekcje/flush.js`, function `kartka(W, tekst, daty)`: replace the line
  `try { lista = JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }`
  with
  `try { lista = JSON.parse(s.slice(a, b + 1).replace(/(:\s*)(-?\d+\.\d+)(?=\s*[,}\]])/g, '$1"$2"')); } catch (e) { return null; }`
  and put this comment line above it: `// liczby z kropką jako tekst, zanim JSON je skróci (7.50 → 7.5 nie przeszłoby formatu X.XX; przegląd 07/12/2026, pkt 2)`. Change nothing else in this file.
- Create `app/tests/pp01.test.cjs`. Its first three lines are the same setup as the first three lines of `app/tests/flush.test.cjs` (`F`, `window`, `localStorage`, `ppm.js`, `P`), without the lines that `pp01` does not use. Then this test:
  `test('Water Feature: pH i brom jako liczba z zerem na końcu (7.50, 7.00) przechodzą format X.XX',()=>{ const W=P.forms.flush.WF.tydzien,daty=F.dni(new Date(2026,11,4),7); const r=F.kartka(W,'[{"date":"04.12.26","c1":"yes","c2":"yes","c3":"yes","c4":7.50,"c5":7.00,"c6":12.4,"c7":"yes"}]',daty); assert.deepEqual(r[6].map(x=>x.v),['yes','yes','yes','7.50','7.00','12','yes']); assert.ok(r[6].every(x=>!x.sprawdz)); });`
  This test fails without the change in `flush.js`.
- Add `app/tests/pp01.test.cjs` to `quality/required-tests.json` in the same form as the other entries.
- `app/tests/flush.test.cjs` stays as it is and green. Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pp01.test.cjs` passes.
