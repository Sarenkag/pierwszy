# Task prz05 (Grzegorz 19/12/2026: "dla qwena do kolejki"; code review 07/12/2026, report 3 points 2, 3 and 10): say aloud the day states and the status bar states

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Kalendarz.vue`
- `moduly/szkielet/src/czesci/PasekDni.vue`
- `moduly/szkielet/src/czesci/PasekWysylki.vue`

## Change / create
- `moduly/szkielet/src/ekrany/Kalendarz.vue`
- `moduly/szkielet/src/czesci/PasekDni.vue`
- `moduly/szkielet/src/czesci/PasekWysylki.vue`

## Background
A shift day, today, the selected day, the number of jobs and the state of the "Dysk" light are shown only by colour or by a hidden badge. A screen reader does not say them.

## What to do
- `Kalendarz.vue`: on the day button (`class="oest-cd"`) add `:aria-pressed="!!x.wybrany"` and `:aria-label="opisDnia(x)"`. Add the function `opisDnia(x)` in the script. It joins with `', '` only the parts that are true, in this order:
  - `String(x.d)`;
  - `T('inny miesiąc', 'other month')` when `x.inny`;
  - `T('dziś', 'today')` when `x.dzis`;
  - `T('zmiana', 'shift')` when `x.praca`;
  - `T('zlecenia: ', 'jobs: ') + x.n` when `x.n`, followed by `T(' (planowane)', ' (planned)')` when `x.plan`.
  In the script the translation function is `props.T`.
- `PasekDni.vue`: on the day button add `:aria-pressed="!!x.wybrany"` and `:aria-label="opisDnia(x)"`. Add the function `opisDnia(x)` in the script. It joins with `', '` only the parts that are true, in this order: `x.nazwa + ' ' + x.numer`; `window.OESTT('dziś', 'today')` when `x.dzis` and `x.nazwa` is not already `window.OESTT('Dziś', 'Today')`; `window.OESTT('zmiana', 'shift')` when `x.praca`; `window.OESTT('zrobione: ', 'done: ') + x.licznik` when `x.licznik`. This component has no `T` property and gets none; `window.OESTT` is the shared function that `Chipy.vue` also uses.
- `PasekWysylki.vue`:
  - on the row with `data-a="toggle"` add `:aria-expanded="!!s.otwarty"`;
  - in the span with `data-lampka="dysk"`, on the inner light `<span class="oest-sbar-l">`, add `role="img"` and `:aria-label`: for `dysk === 'ok'` `T('wszystko zapisane', 'all saved')`, for `dysk === 'czeka'` `T('zmiany czekają na wysłanie', 'changes waiting to be sent')`, for `'limit'` and `'miejsce'` `T('wstrzymane', 'paused')`. The first light, for the network, stays as it is.
- Change only attributes that a screen reader reads. The look, the visible texts, the sizes, the colours, the layout and the logic stay exactly as they are. Nothing on the screen may jump.
- Do not write visual or layout tests. Do not change any existing test. Do not change any other file.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const r=n=>require('fs').readFileSync('moduly/szkielet/src/'+n+'.vue','utf8');for(const n of ['ekrany/Kalendarz','czesci/PasekDni'])if(!r(n).includes(':aria-label=\"opisDnia(x)\"')||!r(n).includes('function opisDnia')||!r(n).includes(':aria-pressed'))process.exit(1);const p=r('czesci/PasekWysylki');if(!p.includes(':aria-expanded')||!p.includes('changes waiting to be sent'))process.exit(1)"` exits 0.
