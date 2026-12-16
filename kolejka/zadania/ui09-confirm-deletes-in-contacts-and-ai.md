# Task ui09 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): confirm deletes in contacts and ai

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Kontakty.vue`
- `moduly/szkielet/src/ekrany/Ai.vue`
- `moduly/szkielet/src/ekrany/PlanTB.vue`

## Change / create
- `moduly/szkielet/src/ekrany/Kontakty.vue`
- `moduly/szkielet/src/ekrany/Ai.vue`

## What to do
- Finding 10 of `docs/audyt/UI-POLISH.md` and the app rule: every action that deletes work asks Yes/No first.
- `Kontakty.vue` (function `usun`, near line 96) removes a person or department on one tap. Before `S.kontaktUsun(id)` ask with `window.OESTOkna.pytaj` exactly the way `PlanTB.vue` near line 109 does it (title, Yes, No, `niebezpieczne: true`), with the title "Usunąć ten kontakt?" / "Delete this contact?". Only when the answer is yes, delete.
- `Ai.vue` (function `usunPojecie`, near line 123) removes a glossary entry on one tap. Ask the same way first, with the title "Usunąć to pojęcie?" / "Delete this term?". Only when the answer is yes, delete.
- A failed dialog counts as No. A backdrop tap or Android Back is never a yes. Read `PlanTB.vue` only as the example; do not change it.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
