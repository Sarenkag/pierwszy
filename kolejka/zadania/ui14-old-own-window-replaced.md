# Task ui14 (Grzegorz 22/12/2026, same "tak" as ui13): the last own-made window goes through OESTOkna

needs: ui13

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/przycisk/przycisk.js`
- `moduly/szkielet/src/main.js`
- `moduly/szkielet/src/czesci/Okno.vue`
- `inspekcje/i-formularz.js` (around line 138: the only caller of `OESTPrzycisk.ask` with `node`)
- `app/www/reactive-vantify.js` (around line 19: `ask` helper)

## Change / create
- `moduly/przycisk/przycisk.js`
- `inspekcje/i-formularz.js`
- `app/www/reactive-vantify.js` (only if it passes `node` or `bare`)

## What to do
- `OESTPrzycisk.ask` already sends every text question to `OESTOkna.pytaj`. Only a window with its own content (`node`, `bare`, `cls`) is still drawn by its own HTML and CSS (`.oest-ask`, lines 7-13 and the Promise below line 49). That is a second dialog system; the rule is one.
- In `przycisk.js`, open those windows through `OESTOkna.okno` (the rounded window from ui13) with the same title, content, buttons, results and Back behaviour. In `i-formularz.js` (the `OESTPrzycisk.ask` call with `node`, around line 138) and, only if it passes `node` or `bare`, in `reactive-vantify.js`, change the call only as much as that needs.
- In `przycisk.js`, remove the own window in the same step: the `.oest-ask` CSS string, `css()`, the DOM building and its key handling. Afterwards `grep -rn "oest-ask" moduly app/www inspekcje` (outside built `lib`/`assets` files) finds no code, only comments that you then also update.
- Keep `OESTPrzycisk.confirm`, `alert`, `leave` and `w.OESTPytaj` working for their 30+ callers; they keep calling `ask`. Do not touch the press effect block (`press()`).
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- `grep -rn "oest-ask{" moduly app/www inspekcje` outside built files finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
