# Task rc01 (Grzegorz 27/12/2026 07:19, his approval: "Przy podziale każda linia ze sprawdzeniem ze starego pliku musi być w nowych plikach, taka sama."): during a test split the ratchet compares the whole check line, including the text inside quotes

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/check-ratchet.cjs` (only the helper `linieSprawdzen` and the R23 loop that uses it)
- `quality/tests/bramka-3-r23.test.cjs`
- `quality/kod.cjs` (read only: `kodWykonywalny`)

## Change / create
- `quality/check-ratchet.cjs`
- `quality/tests/bramka-3-r23.test.cjs`

## Background
- Task ra01 added the split check. Its helper `linieSprawdzen` first runs `bezKomentarzy` (that is `kodWykonywalny`) on the whole file and then takes the lines. `kodWykonywalny` empties every string, so the text inside quotes is lost. Result: when a check is moved to a new file and the expected value inside quotes is changed on the way, the split still passes. Claude checked it on a copy: changing `'raport-ui-check.cjs'` to another name inside a moved `assert.deepEqual` gave "Ratchet PASS". Grzegorz asked for the line to be the same, so this must fail.
- Fix: keep the original line text for the comparison and use `bezKomentarzy` only to count the checks on that one line. Claude tried exactly this on a copy: the real split still passes ("wszystkie 206 sprawdzeń przeniesione bez zmian"), the changed value fails, and all 54 gate tests pass.

## What to do
1. In `quality/check-ratchet.cjs` replace the whole line that defines `linieSprawdzen` with exactly this line:
   `const linieSprawdzen = t => t.split('\n').flatMap(l => Array((bezKomentarzy(l).match(SPRAWDZENIE) || []).length).fill(l.trim()));`
   Change nothing else in that file.
2. In `quality/tests/bramka-3-r23.test.cjs`, in the test whose name starts with `Ratchet R23 przy podziale pliku testu`, add one more case at the end of the list of cases (after the last case, keep every other line exactly as it is). In the new case the old file keeps `assert.equal(a, 1);` and `assert.match(b, /x/);`, and the new file `T + 'b.test.cjs'` gets the two other checks, but inside the throw the text in quotes changes from `c` to `d` (so the line becomes `if (!c) throw Error('d');`). The expected code is 1. Add a comma after the case that is now last, so the list stays valid.
3. Keep the line endings of each file as they are.

## Done when
- `node --test quality/tests/bramka-3-r23.test.cjs` passes, with 2 tests.
- `node --test quality/tests/*.test.cjs` passes, with 54 tests.
- `npm --prefix app test` passes.
