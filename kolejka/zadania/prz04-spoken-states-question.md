# Task prz04 (Grzegorz 19/12/2026: "dla qwena do kolejki"; code review 07/12/2026, report 3 points 2 and 9): say aloud what is added, counted and sent

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/czesci/Pytanie.vue`
- `moduly/szkielet/src/czesci/AparatPunktu.vue`
- `moduly/szkielet/src/czesci/Dzwonek.vue`
- `moduly/szkielet/src/czesci/ZakladkiReactive.vue`

## Change / create
- `moduly/szkielet/src/czesci/Pytanie.vue`
- `moduly/szkielet/src/czesci/AparatPunktu.vue`
- `moduly/szkielet/src/czesci/Dzwonek.vue`
- `moduly/szkielet/src/czesci/ZakladkiReactive.vue`

## Background
An `aria-label` on a button replaces its content for a screen reader. These buttons show a state with a green border, a number or a colour, and the label does not say it.

## What to do
- `Pytanie.vue`:
  - add `role="group"` to the `ion-buttons` with `data-ui="odpowiedzi"` (it already has `:aria-label="p.etykieta"`);
  - the note button (the `ion-button` with `@click="notatka"`): when `tekst` is not empty, append `T(' – dodana', ' – added')` to its `aria-label`. The `ion-input` of the note keeps its label;
  - the photo preview button (`@click="podglad"`): append `' (' + p.zdjecia.length + ')'` to its `aria-label`.
- `AparatPunktu.vue`: append `' (' + liczba + ')'` to the `aria-label` of the button when `liczba` is greater than 0.
- `Dzwonek.vue`: when `licznik` is greater than 0, the `aria-label` is `T('Powiadomienia', 'Notifications') + ' (' + licznik + ')'`; otherwise it stays as today.
- `ZakladkiReactive.vue`: for a tab with `t.wyslane` set `:aria-label="t.tekst + T(' – wysłane do Vantify', ' – sent to Vantify')"`; for the other tabs the attribute is `undefined`, so the visible text is read.
- Change only attributes that a screen reader reads. The look, the visible texts, the sizes, the colours, the layout and the logic stay exactly as they are. Nothing on the screen may jump.
- Do not write visual or layout tests. Do not change any existing test. Do not change any other file.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const r=n=>require('fs').readFileSync('moduly/szkielet/src/czesci/'+n+'.vue','utf8');if(!r('Pytanie').includes('role=\"group\"')||!r('Pytanie').includes(' – added')||!r('ZakladkiReactive').includes(' – sent to Vantify')||!/aria-label=\"[^\"]*liczba/.test(r('AparatPunktu'))||!/aria-label=\"[^\"]*licznik/.test(r('Dzwonek')))process.exit(1)"` exits 0.
