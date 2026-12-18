# Task ui05 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): empty list notes padding

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Inspekcje.vue`
- `moduly/szkielet/src/ekrany/Kalendarz.vue`
- `moduly/szkielet/src/szkielet.css`

## Change / create
- `moduly/szkielet/src/ekrany/Inspekcje.vue`
- `moduly/szkielet/src/ekrany/Kalendarz.vue`

## What to do
- Finding 6 of `docs/audyt/UI-POLISH.md`: the empty-list note in `Inspekcje.vue` (near line 7) is a bare `ion-item` with no side padding, flush against the screen edge, while the button below it sits in `.ion-padding`.
- The note for a day with no inspections in `Kalendarz.vue` (near line 27) has the same problem.
- Put each note inside the same `ion-padding` container the content next to it uses, so the text lines up with the rest of the screen. Keep the note text and its `ion-note` look.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
