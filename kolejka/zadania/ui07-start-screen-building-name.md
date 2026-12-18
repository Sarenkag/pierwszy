# Task ui07 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): start screen building name

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Start.vue`
- `docs/DESIGN-SYSTEM.md`

## Change / create
- `moduly/szkielet/src/ekrany/Start.vue`

## What to do
- Finding 8 of `docs/audyt/UI-POLISH.md`: the start screen `Start.vue` (near line 7) shows `One East Side Tower`, while the approved name in `docs/DESIGN-SYSTEM.md` is `One Eastside` without the word Tower.
- Change that text to `One Eastside`. Change nothing else in the file.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
