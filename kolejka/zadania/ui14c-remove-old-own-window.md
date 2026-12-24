# Task ui14c (Grzegorz 22/12/2026 19:43, split of ui14): remove the old own-made window from przycisk.js

Needs ui14a, ui14b.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/przycisk/przycisk.js`
- `quality/baselines/zasady.json` (the entry with id `ZNACZNIK|brak|moduly/przycisk/przycisk.js`)
- `quality/baselines/ionic.json` (the entry with id `IONIC|przewijanie|moduly/przycisk/przycisk.js`)

## Change / create
- `moduly/przycisk/przycisk.js`
- `quality/baselines/zasady.json`
- `quality/baselines/ionic.json`

## Background
- After ui14a and ui14b nothing calls `OESTPrzycisk.ask` with `node` or `bare`. The own window (`.oest-ask` CSS string, `css()`, the Promise that builds the DOM, its two buttons and its key handling) is a second dialog system; the rule is one.

## What to do
- In `przycisk.js`: in `ask()` every call goes to `w.OESTOkna.pytaj` with the same mapping as today (`tytul`, `tresc`, `tylkoOk`, `niebezpieczne`, `ok`, `anuluj`); when `w.OESTOkna` is missing return `Promise.resolve(false)`. Remove the `CSS` string with `.oest-ask`, the `css()` function, the whole own-window Promise block and its key handling. Update the comments above `ask()` so they no longer mention `node`, `bare` or `cls`. Keep `press()`, `confirm`, `alert`, `leave` and `w.OESTPytaj` working as today.
- In `quality/baselines/zasady.json` remove only the object with id `ZNACZNIK|brak|moduly/przycisk/przycisk.js` (its two buttons are gone). In `quality/baselines/ionic.json` remove only the object with id `IONIC|przewijanie|moduly/przycisk/przycisk.js` (its `overflow:auto` is gone). Keep `IONIC|modul-ui|przycisk`: `press()` still creates a style element. Keep both files valid JSON.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement. Nothing on the screen may jump or shake.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- `grep -rn "oest-ask" moduly/przycisk inspekcje app/www/reactive-vantify.js` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
