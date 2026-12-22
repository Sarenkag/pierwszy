# Task pa03 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, report 1, read-only check): architecture findings 14-21

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/ARCHITECTURE.md`
- `docs/ZASADY.md`
- `docs/DESIGN-SYSTEM.md`
- `moduly/wyglad/wyglad.js`
- `moduly/kafelek/kafelek.js`
- `moduly/wyglad/wyglad.css`
- `app/www/reactive-tree.js`
- `inspekcje/i-zapis-zdjec.js`
- `app/www/reactive-report.js`
- `moduly/powrot/powrot.js`
- `app/www/calendar-core.js`
- `app/www/handover-core.js`
- `moduly/ekrany/ekrany.json`
- `app/www/index.html`
- `app/www/keys.js`
- `app/www/vantify-auto.js`
- `app/www/vantify-import.js`

## Change / create
- `docs/audyt/przeglad-0712/pa03.md` (NEW)

## Background
On 07/12/2026 a code review (report 1) listed the findings below. The app has changed since then. This task only checks, finding by finding, whether each one is still true in the current code. It changes no code.

## Findings to check
- 14. The architecture documents (`ARCHITECTURE.md`, `ZASADY.md`, `DESIGN-SYSTEM.md`) do not mention the Ionic + Vue frame and still name modules that no longer exist (`moduly/wstecz`, `moduly/okna`, `moduly/pasek-dni`, `moduly/naglowek`); rules R2/R4, R11 (`@layer`), R17, R18 (CSP) are declared but not in the code.
- 15. Dead paths: old sections `#v-settings`, `#v-soon`, `#v-appset` and unreachable `render()` branches in `app/www/index.html`; `moduly/kafelek/kafelek.js` styles classes no screen uses; `wyglad.js` wraps `history.pushState` that nobody calls; events `oest:raporty` and `oest:vantify` have no listener.
- 16. Button and field sizes come from two systems: tokens in `moduly/wyglad/wyglad.css` (`--h-btn`, `--h-main`, `--h-icon`) and fixed heights (48, 52, 56, 44, 36 px) written in `moduly/szkielet/src/szkielet.css`.
- 17. PL/EN texts use five ways (`OESTT`, `OESTTx` with `app/teksty`, `data-en`, `T` in Vue, an own dictionary in `reactive-tree.js`); `vantify-auto.js` and `vantify-import.js` read the language from `document.documentElement.lang` instead of `OESTBledy.lang()`.
- 18. Report photos are encoded to JPEG in several places with different quality: `inspekcje/i-zapis-zdjec.js` (`finalFrom`), `app/www/reactive-report.js` (0.72 fixed), `app/www/keys.js` (`prepareMedia`).
- 19. Android plugin names do not match their jobs: `KeysPlugin` (OESTKeys) is the camera, OCR and file export for the whole app; `HandoverPlugin` is the microphone and sharing; file sharing exists twice in Java. Check only the JS side in the listed files.
- 20. Back navigation has two mechanisms: inside a page the frame, between the inspection page and the app `moduly/powrot` with sessionStorage; `moduly/wysylka/wysylka.js` opens the queue with `location.href`; the Photos screen always goes back to Settings (`ekrany.json`, contradiction 5).
- 21. The work shift (4 on / 4 off) is computed twice: `isWorkday` in `calendar-core.js` and `suggestShift` in `handover-core.js`.

## What to do
- Open only the files listed under Read. In a large file, find the named function, selector or text inside that file and read that part; line numbers from 07/12 may have moved.
- For each finding write in `docs/audyt/przeglad-0712/pa03.md`, in English, a section `## 1.N` (N = the finding number above) with three lines:
  - `Status:` one of `still present`, `partly fixed`, `fixed`, `cannot tell from these files`;
  - `Evidence:` file and current line number, and what the code does there now;
  - `Left to do:` one sentence, or `nothing`.
- Report only what you see in these files. Mark a guess as a guess. Do not propose new features.
- Start the file with the line `# Review 1 of 07/12/2026: state on the current code`.
- Do NOT change any other file. Do not run any command except the ones under Done when.

## Done when
- `docs/audyt/przeglad-0712/pa03.md` exists and has a section for each of: 1.14, 1.15, 1.16, 1.17, 1.18, 1.19, 1.20, 1.21.
- Run before finishing: `npm --prefix app test` (the existing tests still pass, because no code changed).
