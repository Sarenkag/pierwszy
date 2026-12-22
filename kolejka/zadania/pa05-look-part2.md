# Task pa05 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, report 2, read-only check): look findings 8-14

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/czesci/ZakladkiReactive.vue`
- `moduly/szkielet/src/czesci/Pytanie.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Lista.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Formularz.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Start.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Fragment.vue`
- `moduly/szkielet/src/ekrany/Start.vue`
- `moduly/szkielet/src/ekrany/Kontakty.vue`
- `moduly/szkielet/src/ekrany/Ai.vue`
- `moduly/szkielet/src/ekrany/OAplikacji.vue`
- `moduly/wyglad/wyglad.css`
- `app/www/theme.css`
- `docs/DESIGN-SYSTEM.md`

## Change / create
- `docs/audyt/przeglad-0712/pa05.md` (NEW)

## Background
On 07/12/2026 a code review (report 2) listed the findings below. The app has changed since then. This task only checks, finding by finding, whether each one is still true in the current code. It changes no code.

## Findings to check
- 8. Controls are built by hand instead of Ionic ones: no `ion-segment` (Reactive tabs, answer switch), no `ion-searchbar` (inspection list search), no `ion-back-button`.
- 9. Look values are spread out although a scale exists: many sizes and colours are written directly in `szkielet.css`; the colour check promised in `docs/DESIGN-SYSTEM.md` ("Walidacja") does not exist.
- 10. `wyglad.css` turns off `backdrop-filter` only for old classes; Vue cards (`.oest-ekran ion-card`, `ion-card.oest-panel`, the notes bar) have `blur(14px)` again in scrolling lists.
- 11. Inspection screens in Vue have Polish texts written in the template and rely on `data-en` + `applyDom` (Formularz, Start, Lista, Podglad); "Zlecenie:" in `Fragment.vue` has no translation; the login screen `ekrany/Start.vue` says "One East Side Tower" instead of "One Eastside".
- 12. Messages, empty states and loading have no single pattern across Profil, Ai, Poczta, Dysk, Kontakty, Konto, Synchronizacja and KalendarzGrafik (different texts, notes and toasts).
- 13. Emoji and text signs sit next to ionicons in buttons: 🎤 📝 ✨ ✓ ↺ in the inspection form, 🗑 ＋ ⚙ in Kontakty, × on thumbnails, ＋ ✕ in Ai, ✓ ✗ in OAplikacji.
- 14. White text on the main gradient (`--grad` in `theme.css`) has low contrast in sunlight; compute the contrast of white on the lightest gradient colour.

## What to do
- Open only the files listed under Read. In a large file, find the named function, selector or text inside that file and read that part; line numbers from 07/12 may have moved.
- For each finding write in `docs/audyt/przeglad-0712/pa05.md`, in English, a section `## 2.N` (N = the finding number above) with three lines:
  - `Status:` one of `still present`, `partly fixed`, `fixed`, `cannot tell from these files`;
  - `Evidence:` file and current line number, and what the code does there now;
  - `Left to do:` one sentence, or `nothing`.
- Report only what you see in these files. Mark a guess as a guess. Do not propose new features.
- Start the file with the line `# Review 2 of 07/12/2026: state on the current code`.
- Do NOT change any other file. Do not run any command except the ones under Done when.

## Done when
- `docs/audyt/przeglad-0712/pa05.md` exists and has a section for each of: 2.8, 2.9, 2.10, 2.11, 2.12, 2.13, 2.14.
- Run before finishing: `npm --prefix app test` (the existing tests still pass, because no code changed).
