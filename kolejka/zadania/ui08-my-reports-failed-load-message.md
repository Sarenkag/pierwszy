# Task ui08 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): my reports failed load message

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/MojeRaporty.vue`
- `moduly/szkielet/src/ekrany/BackupRaporty.vue`

## Change / create
- `moduly/szkielet/src/ekrany/MojeRaporty.vue`

## What to do
- Finding 9 of `docs/audyt/UI-POLISH.md`: in `MojeRaporty.vue` (near line 44) `lista()` has no `.catch`, so a failed archive read leaves the list silently empty with no message.
- Add a catch that shows the error to the person in Polish and English through `OESTBledy.text`, the way this screen and `BackupRaporty.vue` already show errors, and clears the busy state in its finally. Do not show an empty list as if there were no reports. Read `BackupRaporty.vue` only as an example; do not change it.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
