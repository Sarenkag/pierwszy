# Task pc01 (Grzegorz 22/12/2026, on Back from Photos: "Tam skąd przyszedles"): Back from the Photos screen returns to the screen you opened it from

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/main.js`
- `moduly/ekrany/ekrany.json`
- `quality/required-tests.json`

## Change / create
- `moduly/szkielet/src/main.js`
- `moduly/ekrany/ekrany.json`
- `app/tests/pc01.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
The Photos screen (`zdjecia` in `moduly/ekrany/ekrany.json`) has `"rodzic": "settings"`, so Back always goes to Settings, also when Photos was opened from the home screen (the photo-folder chip, `data-nav="zdjecia"`). The parent of a screen comes from `rodzic(t)` in `main.js`. Screen changes go through `wykonaj(cel, o)`; `o.wstecz` is true when the change is a Back.

## What to do
- `ekrany.json`, the `zdjecia` entry: add `"skad": true` and replace the `uwaga` text with `Wstecz wraca tam, skąd się przyszło (Grzegorz 22/12/2026); bez zapamiętanego ekranu (np. start apki na Zdjęciach) wraca do Ustawień.`. Keep `"rodzic": "settings"`.
- `main.js`:
  - In the `routes` map add `skad: !!e.skad` to `meta`.
  - Below `const rodziceDanych = [];` add `const skadEkranu = {}; // ekrany z „skad”: true w ekrany.json – Wstecz wraca tam, skąd się przyszło (Grzegorz 22/12/2026)`.
  - In `rodzic(t)`, right after `const r = dopasuj(t), id = r.meta.rodzic;`, add `if (r.meta.skad && skadEkranu[czysta(t)]) return skadEkranu[czysta(t)];`.
  - In `wykonaj(cel, o)`, keep `const wroc = ...` as the first use of the old route, then right after the line `const r = dopasuj(cel);` add `if (r.meta.skad && !(o && o.wstecz) && stan.trasa && stan.trasa !== cel) skadEkranu[cel] = stan.trasa;`. This line must stay before `stan.trasa = cel;`.
  - Change nothing else.
- Create `app/tests/pc01.test.cjs` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). It reads `ekrany.json` as JSON and `main.js` as text and checks: the `zdjecia` entry has `skad === true` and `rodzic === "settings"`; `main.js` contains `skad: !!e.skad`, `const skadEkranu = {}`, `skadEkranu[cel] = stan.trasa`, and in `rodzic(` a `return skadEkranu[`; the `skadEkranu[cel] = stan.trasa` line comes before `stan.trasa = cel;`. The test fails on the code before this change.
- Add `app/tests/pc01.test.cjs` to `quality/required-tests.json` in the same form as the other entries.
- Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pc01.test.cjs` passes.
