# Task pa04 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, report 2, read-only check): look findings 1-7

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/main.js`
- `moduly/szkielet/src/czesci/Okno.vue`
- `moduly/szkielet/src/czesci/StatusInspekcji.vue`
- `moduly/szkielet/src/czesci/Pigulka.vue`
- `moduly/szkielet/src/ekrany/Ustawienia.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Formularz.vue`
- `moduly/szkielet/src/czesci/KolejkaInsp.vue`
- `moduly/szkielet/src/czesci/LogoTytul.vue`
- `moduly/wyglad/wyglad.css`
- `app/www/theme.css`
- `inspekcje/insp.css`

## Change / create
- `docs/audyt/przeglad-0712/pa04.md` (NEW)

## Background
On 07/12/2026 a code review (report 2) listed the findings below. The app has changed since then. This task only checks, finding by finding, whether each one is still true in the current code. It changes no code.

## Findings to check
- 1. Yes/No questions, messages and the stage choice are `ion-alert`; no CSS rule styles `ion-alert`, `ion-toast` or `ion-action-sheet`, so they show the plain Ionic look, unlike `Okno.vue`; `szkielet.css` has two almost equal blocks "jak dawne .oest-ask".
- 2. Screens of one Settings group have three looks, chosen by the class of the main div (`.oest-ekran`, `.oest-panel`, none): cards, fields and the "Zapisz ustawienia" button differ between Profil, Raporty, Zdjecia, Poczta, Synchronizacja, Dysk, Kontakty, Ai.
- 3. The same inspection state has two colours and two shapes: the pill (`Pigulka.vue`, colours written in `szkielet.css`: in progress `#f0c75e`, paused `#79b8ff`, not started `#c3c9e8`) and the stage button (`StatusInspekcji.vue`, Ionic palette `#ffd23f`, `#3b82f6`, medium).
- 4. The most tapped buttons are below 44 px: check the selectors at `szkielet.css` lines named in the review (649, 642, 276, 283, 390, 591 on 07/12), the buttons in `KolejkaInsp.vue` and the weather text in `LogoTytul.vue`.
- 5. Every `ion-button` without `fill="outline"` or `fill="clear"` gets the main gradient, so in `Formularz.vue` "Wyślij", "Odrzuć", "Wyczyść inspekcję", "Podgląd raportu" and × all look like main actions.
- 6. `moduly/wyglad/wyglad.css` is loaded last and sets font, size and weight of every h1/h2/h3 with `!important`, overriding `szkielet.css`; `inspekcje/insp.css` and `theme.css` add more `!important` rules.
- 7. Form fields are restyled from inside Ionic (`.input-wrapper`, `.label-text-wrapper` with `transform:none !important`, `.native-wrapper`, `.native-input`) instead of `fill="outline"` and `label-placement="stacked"`.

## What to do
- Open only the files listed under Read. In a large file, find the named function, selector or text inside that file and read that part; line numbers from 07/12 may have moved.
- For each finding write in `docs/audyt/przeglad-0712/pa04.md`, in English, a section `## 2.N` (N = the finding number above) with three lines:
  - `Status:` one of `still present`, `partly fixed`, `fixed`, `cannot tell from these files`;
  - `Evidence:` file and current line number, and what the code does there now;
  - `Left to do:` one sentence, or `nothing`.
- Report only what you see in these files. Mark a guess as a guess. Do not propose new features.
- Start the file with the line `# Review 2 of 07/12/2026: state on the current code`.
- Do NOT change any other file. Do not run any command except the ones under Done when.

## Done when
- `docs/audyt/przeglad-0712/pa04.md` exists and has a section for each of: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7.
- Run before finishing: `npm --prefix app test` (the existing tests still pass, because no code changed).
