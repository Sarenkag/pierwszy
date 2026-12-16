# Task ui04 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): photo list loading spinner

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Zdjecia.vue`
- `moduly/szkielet/src/ekrany/MojeRaporty.vue`
- `moduly/szkielet/src/szkielet.css`

## Change / create
- `moduly/szkielet/src/ekrany/Zdjecia.vue`

## What to do
- Finding 5 of `docs/audyt/UI-POLISH.md`: in `Zdjecia.vue` (near line 4) the whole screen is `v-if="d"`, so while the first `Z.dane()` read is pending the person sees a blank area.
- Show the shared inline spinner (class `oest-inline`, used the same way in `MojeRaporty.vue`) until the data arrives, then the screen as now. Read `MojeRaporty.vue` only to copy how it shows `oest-inline`; do not change it.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
