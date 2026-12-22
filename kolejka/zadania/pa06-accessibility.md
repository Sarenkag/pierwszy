# Task pa06 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, report 3, read-only check): accessibility findings 4-8 and 10-14

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`
- `app/www/theme.css`
- `moduly/szkielet/src/czesci/PrzegladZdjec.vue`
- `moduly/szkielet/src/czesci/PrzelacznikMiesiaca.vue`
- `moduly/szkielet/src/czesci/PasekWysylki.vue`
- `moduly/szkielet/src/main.js`
- `inspekcje/form-ui.js`
- `moduly/szkielet/src/czesci/Lampka.vue`
- `moduly/szkielet/src/czesci/LiniaStanu.vue`
- `moduly/szkielet/src/czesci/Filtr.vue`
- `moduly/szkielet/src/czesci/Klocek.vue`
- `moduly/szkielet/src/Rama.vue`
- `moduly/szkielet/src/czesci/Okno.vue`
- `moduly/szkielet/src/ionic.js`

## Change / create
- `docs/audyt/przeglad-0712/pa06.md` (NEW)

## Background
On 07/12/2026 a code review (report 3) listed the findings below. The app has changed since then. This task only checks, finding by finding, whether each one is still true in the current code. It changes no code.

## Findings to check
- 4. The "Zaległa" (and "Odzyskana") pill has red 12 px text on a 16% tint of the same red, below 4.5:1; dimmed tiles are lower still.
- 5. Borders of fields and cards (`--line` = rgba(255,255,255,.12) on `--field` .07) are about 1.5:1, below the 3:1 needed for control borders.
- 6. With large Android font, fixed widths or heights with `overflow: hidden` and no ellipsis cut text (pill width 98 px and the other fixed sizes named in the review).
- 7. Much text is 10-12 px, often grey and in capitals.
- 8. Small tap targets: thumbnail buttons in `PrzegladZdjec.vue`, filter chips, `.oest-ntp-i` (36 px), Reactive date fields, month switch arrows in `PrzelacznikMiesiaca.vue`.
- 10. Status messages are announced unreliably or too much: the whole status bar is `role="status"`; screen notes and toasts (3500 ms in `main.js`) have no live region.
- 11. Clickable things that are not buttons for a screen reader, and buttons without state: the ⋮ menu built in `inspekcje/form-ui.js`, the checklist rows, `Lampka.vue`, `LiniaStanu.vue`, `Filtr.vue`. Leave out Ai ✕ and the Nagrania play button: task prz06 covers them.
- 12. Inspection details open only by a 0.4 s long press on the tile (`Klocek.vue`); no button or screen reader action does the same.
- 13. After a screen change focus does not move to the title (`Rama.vue`); small dialogs have their title as `<b>` without `aria-labelledby` (`Okno.vue`).
- 14. "Reduce motion" does not turn off Ionic animations: `ionic.js` starts Ionic with `animated: true` without checking the setting.

## What to do
- Open only the files listed under Read. In a large file, find the named function, selector or text inside that file and read that part; line numbers from 07/12 may have moved.
- For each finding write in `docs/audyt/przeglad-0712/pa06.md`, in English, a section `## 3.N` (N = the finding number above) with three lines:
  - `Status:` one of `still present`, `partly fixed`, `fixed`, `cannot tell from these files`;
  - `Evidence:` file and current line number, and what the code does there now;
  - `Left to do:` one sentence, or `nothing`.
- Report only what you see in these files. Mark a guess as a guess. Do not propose new features.
- Start the file with the line `# Review 3 of 07/12/2026: state on the current code`.
- Do NOT change any other file. Do not run any command except the ones under Done when.

## Done when
- `docs/audyt/przeglad-0712/pa06.md` exists and has a section for each of: 3.4, 3.5, 3.6, 3.7, 3.8, 3.10, 3.11, 3.12, 3.13, 3.14.
- Run before finishing: `npm --prefix app test` (the existing tests still pass, because no code changed).
