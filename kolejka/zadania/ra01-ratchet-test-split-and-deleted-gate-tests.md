# Task ra01 (Grzegorz 27/12/2026 07:19, his approval: "Przy podziale każda linia ze sprawdzeniem ze starego pliku musi być w nowych plikach, taka sama. Potem każdy plik liczony osobno." and "Usunięcie całego pliku z testami bramki ma być łapane tak samo jak przy testach apki."): the ratchet allows splitting a test file only when every check moves unchanged, and catches a deleted file in quality/tests

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/check-ratchet.cjs` (section 3, lines about 90-110: the deleted-file loop and the R23 loop)
- `quality/tests/gate.test.cjs` (only the part `// ---------- ochrona kryteriów (ratchet) ----------`: helpers `repo`, `M`, `ratchet` and the test `Ratchet R23: ...`)
- `quality/kod.cjs` (read only: `kodWykonywalny`)

## Change / create
- `quality/check-ratchet.cjs`
- `quality/tests/gate.test.cjs`

## Background
- Today R23 counts the checks of each changed test file and fails when the count goes down. The gate tests will be split into several files (next tasks gs01 and gs02, `Needs ra01`), so the old file loses checks and new files get them. A plain sum is not enough: one check removed in one file and one added in another would keep the sum. Grzegorz decided: during a split every check line of the old file must appear, unchanged, in the old file or in the new files, and the total must be equal. After the split each file is counted on its own as today.
- Today a deleted or renamed file is an error only under `app/tests/`. A deleted file under `quality/tests/` passes. It must be an error too.

## What to do
In `quality/check-ratchet.cjs`:
1. In the loop over `changes` that reports deleted files, change only the regex of the error line from `/^app\/tests\//` to `/^(app|quality)\/tests\//`. Keep the `redukcja` line above it exactly as it is (it stays `app/tests` only).
2. Before the R23 loop, make the list of test files added in this PR: `const dodane = changes.filter(c => c[0] === 'A' && /^(app|quality)\/tests\/.+\.c?js$/.test(c[1])).map(c => c[1]);`
3. Add a helper next to `sprawdzenia`: `const linieSprawdzen = t => bezKomentarzy(t).split('\n').flatMap(l => Array((l.match(SPRAWDZENIE) || []).length).fill(l.trim()));` (one entry per check, the text is the trimmed line of executable code).
4. In the R23 loop, replace the single line `if (n1 < n0) errors.push(...)` with this logic (the `else if (n1 !== n0) notes.push(...)` line stays):
   - if `n1 < n0` and `st === 'M'` and `dodane.length > 0`: it is a split. `przed = linieSprawdzen(was)`; `po = linieSprawdzen(current text of now)` plus `linieSprawdzen` of every file in `dodane` (read from `ROOT`). Count the entries of `po` in a Map; for each entry of `przed` take one from the Map, and collect the ones not found in `brak`.
     - when `brak.length === 0` and `po.length === przed.length`: `notes.push(now + ': podział na ' + dodane.join(', ') + ' – wszystkie ' + n0 + ' sprawdzeń przeniesione bez zmian (R23)')` and no error.
     - otherwise one error: `errors.push(now + ': podział testów –' + (brak.length ? ' brakuje ' + brak.length + ' sprawdzeń ze starego pliku albo zmieniono je (np. „' + brak[0].slice(0, 80) + '”)' : '') + (po.length !== przed.length ? ' suma sprawdzeń ' + przed.length + ' → ' + po.length + ', musi być równa' : '') + ' (R23)')`.
   - else if `n1 < n0`: the old error line exactly as it is now (`mniej sprawdzeń niż na ...`).
5. In the comment at the top of the file, after the R23 line, add one comment line: `//   - przy podziale pliku testu (nowe pliki testów w tym PR) każda linia ze sprawdzeniem ze starego pliku musi być bez zmian w starym albo nowych plikach, a suma równa (decyzja właściciela 27/12/2026),` and in the line about deleted files write `app/tests/ i quality/tests/`.

In `quality/tests/gate.test.cjs`, right after the test `Ratchet R23: zmieniony test z mniejszą liczbą sprawdzeń ...`, add two tests (keep every other line of the file exactly as it is):
- Test `Ratchet R23 przy podziale pliku testu: każde sprawdzenie ze starego pliku bez zmian w nowych plikach i równa suma → PASS; usunięte, zmienione albo dodane sprawdzenie → FAIL, także gdy w innym pliku jedno przybędzie`:
  - `const T = 'app/tests/';` (folder of the sample files inside the temporary repo)
  - `const stary = "assert.equal(a, 1);\nassert.match(b, /x/);\nif (!c) throw Error('c');\nassert.ok(d);\n";`
  - loop over `[teraz, nowe, kod]` with these cases (`nowe` is an object of new files):
    1. `["assert.equal(a, 1);\nassert.match(b, /x/);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\n" }, 0]`
    2. `["assert.equal(a, 1);\n", { [T + 'b.test.cjs']: "assert.match(b, /x/);\n", [T + 'c.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\n" }, 0]`
    3. `["assert.equal(a, 1);\nassert.match(b, /x/);\nassert.ok(e);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\n" }, 1]` (one check gone from the new file, one added in the old file)
    4. `["assert.equal(a, 1);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\nassert.ok(e);\n" }, 1]` (one check gone from the old file, one added in the new file)
    5. `["assert.equal(a, 1);\n", { [T + 'b.test.cjs']: "assert.match(b, /x/);\nassert.ok(e);\n", [T + 'c.test.cjs']: "if (!c) throw Error('c');\n" }, 1]` (one check gone from one new file, one added in another new file)
    6. `["assert.equal(a, 2);\nassert.match(b, /x/);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\n" }, 1]` (a moved check changed)
    7. `["assert.equal(a, 1);\nassert.match(b, /x/);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\nassert.ok(e);\n" }, 1]` (sum bigger)
  - each case: `const { d, g } = repo(M, []); write(d, { [T + 'a.test.cjs']: stary }); g('add', '-A'); g('commit', '-qm', 'base2'); g('branch', '-f', 'main', 'HEAD'); write(d, { [T + 'a.test.cjs']: teraz, ...nowe }); g('add', '-A'); g('commit', '-qm', 'pr'); const r = ratchet(d); assert.equal(r.code, kod, r.out); if (kod) assert.match(r.out, /podział testów/); else assert.match(r.out, /przeniesione bez zmian/);`
- Test `Ratchet: usunięcie pliku testu z quality/tests → FAIL`: `const { d, g } = repo(M, []); const Q2 = 'quality/tests/' + 'q.test.cjs'; write(d, { [Q2]: 'assert.ok(1);\n' }); g('add', '-A'); g('commit', '-qm', 'base2'); g('branch', '-f', 'main', 'HEAD'); g('rm', '-q', Q2); g('commit', '-qm', 'pr'); const r = ratchet(d); assert.equal(r.code, 1, r.out); assert.match(r.out, /Usunięto\/przeniesiono plik testu: quality\/tests\/q\.test\.cjs/);`

Do not run git yourself; the test helpers run git inside temporary folders, that is fine. Do not change any other file.
At the end write one line: what you changed and where.

## Done when
- `node --test quality/tests/gate.test.cjs` passes 54 of 54.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
