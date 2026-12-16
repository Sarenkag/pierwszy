# Task odl07 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): register every app test in the gate

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/required-tests.json`

## Change / create
- `quality/required-tests.json`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, LOW: `quality/required-tests.json:6-28` vs `app/tests/`: test files in `app/tests` are not registered, so the gate does not require them. The rule in `kolejka/PROJECT-RULES.md`: a step that adds a test registers it.
- Add one `{"file": "app/tests/<name>"}` entry to the `node` list for each of these files, in this order: `backup-odtworz.test.cjs`, `kolejka-odpornosc.test.cjs`, `nap002.test.cjs`, `nap003.test.cjs`, `nap005.test.cjs`, `nap008.test.cjs`, `nap009.test.cjs`, `nap010.test.cjs`, `nap011.test.cjs`, `nap013.test.cjs`, `nap015.test.cjs`, `nap021.test.cjs`, `nap023.test.cjs`, `nap024.test.cjs`, `nap025.test.cjs`, `nap026.test.cjs`, `nap027.test.cjs`, `nap033.test.cjs`, `nap034.test.cjs`, `nap037.test.cjs`, `nap038.test.cjs`, `nap041.test.cjs`, `nap044.test.cjs`, `nap045.test.cjs`, `nap046.test.cjs`, `nap051.test.cjs`, `nap052.test.cjs`, `nap053.test.cjs`, `nap054.test.cjs`, `nap055.test.cjs`, `nap056.test.cjs`, `nap057.test.cjs`, `nap058.test.cjs`, `nap062.test.cjs`, `nap063.test.cjs`, `nap070.test.cjs`, `nap071.test.cjs`, `nap072.test.cjs`, `nap073.test.cjs`, `nap074.test.cjs`, `nap075.test.cjs`, `nap083.test.cjs`, `nap090.test.cjs`, `nap091.test.cjs`, `nap093.test.cjs`, `nap094.test.cjs`, `nap095.test.cjs`, `nap097.test.cjs`, `nap098.test.cjs`, `puste-catch.test.cjs`, `scal-wygrywa.test.cjs`, `synchronizacja.test.cjs`. Keep every existing entry, `browser`, `zdjeteZaZgoda`, `allowedSkips` and `redukcjaZaZgoda` exactly as they are. The file must stay valid JSON.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
