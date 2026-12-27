# Task gs02 (Grzegorz 27/12/2026 07:19: "Podział na 6 plików: tak"): split the gate tests, part 2 of 2 – three more groups of tests to new files

Needs gs01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/tests/gate.test.cjs`
- `quality/tests/bramka-2-zapadka.test.cjs` (read only: the first lines show the header to copy)

## Change / create
- quality/tests/gate.test.cjs
- quality/tests/bramka-4-zapadka-wplyw.test.cjs (NEW)
- quality/tests/bramka-5-wplyw.test.cjs (NEW)
- quality/tests/bramka-6-g2.test.cjs (NEW)

## Background
- Task gs01 moved the shared helpers to `quality/tests/pomoc-bramki.cjs` and two groups of tests to new files. This task moves three more groups, so the gate tests are in 6 files that `node --test` runs at the same time.
- The ratchet checks the split: every line with a check of the old file must appear in the new files exactly the same, and the total must be equal. So move lines without changing them.

## What to do
1. Create the three new files. Each starts with one comment line saying which gate tests it holds and that it was split from `gate.test.cjs` for speed, then exactly the header lines of `bramka-2-zapadka.test.cjs` after its comment line (`'use strict'`, the `require` lines and the line `const { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run } = require('./pomoc-bramki.cjs');`).
2. MOVE tests (whole `test(...)` blocks, unchanged, same order) out of `gate.test.cjs`:
   - into `bramka-4-zapadka-wplyw.test.cjs`: from the test `Ratchet: usunięcie pliku testu z quality/tests → FAIL` to the test `Wpływ: dane formularza (ppm.js) ...` (both included; between them are `Ratchet: licznik „maks” ...`, `Ratchet: usunięcie pliku testu z app/tests → FAIL` and the first three `Wpływ: ...` tests);
   - into `bramka-5-wplyw.test.cjs`: from the test `Wpływ: zmieniony test lub jego pomocnik = ten test` to the test `Wpływ: nie ma przełącznika „bezpieczne” ...` (both included);
   - into `bramka-6-g2.test.cjs`: from the test `Ratchet: mapa wpływu może tylko poszerzać testy ...` to the last test of the file (both included).
   After this `gate.test.cjs` holds only the tests from its first test to `Runner przeglądarkowy: kod 0 bez potwierdzenia PASS = NOT RUN ...`.
3. Do not change, add or delete any check, test name or helper. Do not change any other file. Do not run git.
At the end write one line: how many tests are in each of the 6 test files (together it must be 54).

## Done when
- `node --test quality/tests/*.test.cjs` passes 54 of 54.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
