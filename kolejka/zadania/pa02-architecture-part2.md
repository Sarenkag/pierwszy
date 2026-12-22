# Task pa02 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, report 1, read-only check): architecture findings 7-9 and 11-13

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/zasady.cjs`
- `moduly/szkielet/src/main.js`
- `moduly/szkielet/src/czesci.js`
- `moduly/szkielet/src/czesci/StatusInspekcji.vue`
- `moduly/szkielet/src/czesci/PoleDaty.vue`
- `moduly/przycisk/przycisk.js`
- `inspekcje/i-ekrany.js`
- `inspekcje/index.html`
- `moduly/szkielet/src/Rama.vue`
- `app/www/vantify-sync.js`
- `app/www/vantify-auto.js`
- `moduly/szkielet/src/czesci/Pigulka.vue`
- `app/www/ppm-ui.js`
- `inspekcje/i-start.js`
- `moduly/ekrany/ekrany.json`

## Change / create
- `docs/audyt/przeglad-0712/pa02.md` (NEW)

## Background
On 07/12/2026 a code review (report 1) listed the findings below. The app has changed since then. This task only checks, finding by finding, whether each one is still true in the current code. It changes no code.

## Findings to check
- 7. The "one thing, one place" checks (JM, KOPIA) in `quality/zasady.cjs` skip every `lib/` folder (the built Vue app), skip `vantify-akcje.js`, and skip inline scripts of `app/www/index.html`; `moduly/szkielet/src/main.js` looks for the old back arrow by the class `.top .back`.
- 8. Dialogs do not all go through `Okno.vue`: `pytaj` and `komunikat` are two separate ion-alerts, `wybor` is an ion-action-sheet outside the dialog stack, `OESTCzesci.pokaz` has its own ion-modal, `StatusInspekcji.vue` its own alertController, `PoleDaty.vue` an ion-modal, `moduly/przycisk` its own `div.oest-ask`; the exit question uses `OESTPrzycisk`.
- 9. Inspections are a separate page with its own back table in `inspekcje/i-ekrany.js`, old `data-go` links and screens missing from `moduly/ekrany/ekrany.json`; the `i-*.js` files share one scope and depend on the load order in `inspekcje/index.html`; the Apps Script mode (`IN_GAS`, `api("getSetup")`) is still in the code.
- 11. The Vue frame depends on old modules: the exit question goes through `OESTPrzycisk`, the language switch calls `OESTSettings` and `OESTSettingsUI.applyTheme`, and the top bar of every screen reads `OESTHome.dane()`, so `inspekcje/index.html` must load `home.js`, `settings-ui.js`, `ppm-ui.js`, `pogoda.js`, `nowosci.js`.
- 12. Vantify talks to the server two ways: the job list through a hidden WebView with `vantify-sync.js` (reads the login header), the actions through `VantifyApi` directly; the comment in `vantify-sync.js` says the app does not know the login or password, which is no longer true.
- 13. Status to pill mapping is in five places: `ppm-ui.js` (twice), `reactive.js` (`RX_TRYB`), `Pigulka.vue` (`TRYB`) and `StatusInspekcji.vue` (its own Ionic colours); `i-start.js` calls the state done "✓ Zakończona" while the pill says "Gotowa".

## What to do
- Open only the files listed under Read. In a large file, find the named function, selector or text inside that file and read that part; line numbers from 07/12 may have moved.
- For each finding write in `docs/audyt/przeglad-0712/pa02.md`, in English, a section `## 1.N` (N = the finding number above) with three lines:
  - `Status:` one of `still present`, `partly fixed`, `fixed`, `cannot tell from these files`;
  - `Evidence:` file and current line number, and what the code does there now;
  - `Left to do:` one sentence, or `nothing`.
- Report only what you see in these files. Mark a guess as a guess. Do not propose new features.
- Start the file with the line `# Review 1 of 07/12/2026: state on the current code`.
- Do NOT change any other file. Do not run any command except the ones under Done when.

## Done when
- `docs/audyt/przeglad-0712/pa02.md` exists and has a section for each of: 1.7, 1.8, 1.9, 1.11, 1.12, 1.13.
- Run before finishing: `npm --prefix app test` (the existing tests still pass, because no code changed).
