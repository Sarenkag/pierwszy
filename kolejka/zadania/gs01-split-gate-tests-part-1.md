# Task gs01 (Grzegorz 27/12/2026 07:19: "Podział na 6 plików: tak", conditions: no check disappears, each file counted on its own): split the gate tests, part 1 of 2 – shared helpers to one module, two groups of tests to new files

Needs ra01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/tests/gate.test.cjs`

## Change / create
- quality/tests/gate.test.cjs
- quality/tests/pomoc-bramki.cjs (NEW)
- quality/tests/bramka-2-zapadka.test.cjs (NEW)
- quality/tests/bramka-3-r23.test.cjs (NEW)

## Background
- `quality/tests/gate.test.cjs` has 54 tests that run one after another (about 45-60 s). `node --test quality/tests/*.test.cjs` runs separate files at the same time, so 6 files take about 21 s (measured by Claude on a copy). This task makes the first 3 files, task gs02 the other 3.
- The ratchet (task ra01) checks the split: every line with a check (`assert...`, `zasadaFail(`, `throw ...Error(`, `bad.push(`) of the old file must appear in the new files exactly the same, and the total must be equal. So move lines without changing them: no reformatting, no renaming, no merging of tests.

## What to do
1. Create `quality/tests/pomoc-bramki.cjs`: `'use strict';`, the same `require` lines as `gate.test.cjs` lines 4-5 (`assert`, `fs`, `os`, `path`, `spawnSync`, `execFileSync`; `test` is not needed there), then MOVE into it, unchanged and in the same order, every top-level definition of `gate.test.cjs` that is not a `test(...)` call, with the section comments (`// ---------- ... ----------`) and comments right above them. Expected names: `Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run`; if you find another top-level helper, move it too and add it to every list below. At the end: `module.exports = { ...all these names };`. `Q` stays `path.resolve(__dirname, '..')` (same folder, same result).
2. In `gate.test.cjs` keep lines 1-5 (comments, `'use strict'`, the `require` lines) and add right after them this one line: `const { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run } = require('./pomoc-bramki.cjs');`
3. Create `quality/tests/bramka-2-zapadka.test.cjs` and `quality/tests/bramka-3-r23.test.cjs`. Each starts with one comment line saying which gate tests it holds and that it was split from `gate.test.cjs` for speed, then the same lines 3-5 as `gate.test.cjs` (`'use strict'` and the `require` lines) and the same helper line as in step 2.
4. MOVE tests (whole `test(...)` blocks, unchanged, same order) out of `gate.test.cjs`:
   - into `bramka-2-zapadka.test.cjs`: from the test `Ratchet: bez zmian = PASS` to the test `Ratchet: nowy wpis w baseline → FAIL; usunięcie wpisu → PASS` (both included);
   - into `bramka-3-r23.test.cjs`: the test `Ratchet R23: zmieniony test z mniejszą liczbą sprawdzeń ...` and the next test `Ratchet R23 przy podziale pliku testu: ...`.
   All other tests stay in `gate.test.cjs` where they are.
5. Do not change, add or delete any check, test name or helper body. Do not change any other file. Do not run git.
At the end write one line: how many tests are now in each of the 3 test files (together it must be 54).

## Done when
- `node --test quality/tests/gate.test.cjs quality/tests/bramka-2-zapadka.test.cjs quality/tests/bramka-3-r23.test.cjs` passes 54 of 54.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
