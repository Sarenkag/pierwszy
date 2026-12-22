# Task pa07 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, report 4, read-only check): code quality findings 2 and 5-9

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/reactive.js`
- `app/www/reactive-vantify.js`
- `app/www/ppm.js`
- `app/www/vantify-import.js`
- `app/www/aktywa.js`
- `app/www/index.html`
- `moduly/szkielet/src/czesci/NaglowekInspekcji.vue`
- `quality/zasady.cjs`
- `quality/baselines/logika.json`
- `quality/jedno-miejsce.json`

## Change / create
- `docs/audyt/przeglad-0712/pa07.md` (NEW)

## Background
On 07/12/2026 a code review (report 4) listed the findings below. The app has changed since then. This task only checks, finding by finding, whether each one is still true in the current code. It changes no code.

## Findings to check
- 2. Silent catches swallow errors: on 07/12 there were 218 empty catch blocks in 57 files; check the four named files (`reactive.js`, `reactive-vantify.js`, `ppm.js`, `vantify-import.js`) and count empty catches without a `blad-ok` comment.
- 5. Old `app/www` code has very long lines and huge functions; count lines of 1000 characters or more in `reactive.js` and name the longest.
- 6. Short helper functions are copied in many files; the KOPIA check in `quality/zasady.cjs` only finds copies of 40 tokens or more.
- 7. Dead files loaded at every start: `app/www/aktywa.js` is loaded by `index.html` and read by nobody; `NaglowekInspekcji.vue` is used only by its story.
- 8. Exported functions nobody calls: `registerAdapters` and `setQueueStats` in `settings-ui.js` are known; check the exports of the four files listed in finding 2 that have no caller inside the listed files, and mark them as a guess.
- 9. The ratchet checks and registers (`quality/zasady.cjs`, `quality/baselines/logika.json`, `quality/jedno-miejsce.json`) do not catch dead code or small copies.

## What to do
- Open only the files listed under Read. In a large file, find the named function, selector or text inside that file and read that part; line numbers from 07/12 may have moved.
- For each finding write in `docs/audyt/przeglad-0712/pa07.md`, in English, a section `## 4.N` (N = the finding number above) with three lines:
  - `Status:` one of `still present`, `partly fixed`, `fixed`, `cannot tell from these files`;
  - `Evidence:` file and current line number, and what the code does there now;
  - `Left to do:` one sentence, or `nothing`.
- Report only what you see in these files. Mark a guess as a guess. Do not propose new features.
- Start the file with the line `# Review 4 of 07/12/2026: state on the current code`.
- Do NOT change any other file. Do not run any command except the ones under Done when.

## Done when
- `docs/audyt/przeglad-0712/pa07.md` exists and has a section for each of: 4.2, 4.5, 4.6, 4.7, 4.8, 4.9.
- Run before finishing: `npm --prefix app test` (the existing tests still pass, because no code changed).
