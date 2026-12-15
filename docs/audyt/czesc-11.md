# Audit part 11 of 12

Files read in this part:

- `moduly/wzory/LEGENDA.md`
- `moduly/wzory/wzory.js`
- `moduly/zdjecia/zdjecia.js`
- `moduly/znacznik/README.md`
- `moduly/znacznik/znacznik.js`
- `quality/.gitignore`
- `quality/README.md`
- `quality/baselines/architecture.json`
- `quality/baselines/czcionka-przebieg.json`
- `quality/baselines/ionic.json`
- `quality/baselines/logika.json`
- `quality/baselines/moduly-zasady.json`
- `quality/baselines/pdf-z-docx.json`
- `quality/baselines/pl-en.json`
- `quality/baselines/word-pdf.json`
- `quality/baselines/wstecz-tabela.json`
- `quality/baselines/wtyczki-kontrakt.json`
- `quality/baselines/zasady.json`
- `quality/check-architecture.cjs`
- `quality/check-ratchet.cjs`
- `quality/inwentaryzacja-ppm.md`
- `quality/jedno-miejsce.json`
- `quality/klucz-podpisu.cjs`
- `quality/klucz-podpisu.json`
- `quality/kod.cjs`
- `quality/konsola.cjs`
- `quality/ochrona-main.sh`
- `quality/package.json`
- `quality/required-tests.json`
- `quality/run-gate.cjs`
- `quality/strona-inspekcji.cjs`
- `quality/summarize.cjs`
- `quality/tests/gate.test.cjs`
- `quality/wplyw-slad.cjs`
- `quality/wplyw.cjs`
- `quality/wplyw.json`

## Findings

- **HIGH** — `quality/check-ratchet.cjs:49` (with `quality/required-tests.json:34-47`): the `redukcjaZaZgoda` escape hatch downgrades the removal of *any* mandatory test from *either* list (`node` or `browser`) to a warning, without checking it against `redukcja.zostaja`. The manifest committed on `main` already carries a `redukcjaZaZgoda` block whose `zostaja` covers only 6 of the 9 node tests, so dropping `app/tests/model.test.cjs`, `app/tests/bot-vantify.test.cjs` or `app/tests/notatki-glos.test.cjs` from the list passes the gate with `::warning` and exit 0 — although the recorded owner consent does not cover those files. The sibling branch for deleted test *files* (`check-ratchet.cjs:95`) does apply the `zostaja` scope, so the two branches disagree, and `quality/README.md:9` / `:72` promise "usunięcie pliku testu = FAIL" / "usunięcie testu daje FAIL w PR". This is the gate weakening itself (QG-014, REL-012, AI-007): one committed block permanently disarms the ratchet for every later PR. Reproduced by running `check-ratchet.cjs` against a scratch base repo in which one node test was removed from the list while `redukcjaZaZgoda` was present → `Ratchet PASS`, exit 0, warnings only. Fix: scope line 49 with `if (!n && redukcja && (redukcja.zostaja || []).includes(b.file))` and push an error otherwise.

- **MEDIUM** — `quality/check-ratchet.cjs:37-38`: the recorded consent is validated only by the regex `cmsg_[A-Za-z0-9]{20,}`, never checked to exist or to be an actual owner approval, so any string of that shape (an invented one, or a message id about something else) arms the escape hatch permanently. Why it matters: the ratchet's only real protection ("tylko świadoma decyzja właściciela") becomes self-granted by the author of the PR that weakens the gate. Fix: verify the id against an approval record the author cannot edit in the same PR (e.g. a signed allowlist outside `quality/`, or a lookup of the message in the repo history) instead of a format check.

- **MEDIUM** — `quality/README.md:11` and `quality/wplyw.json` vs `app/tests/` and `quality/required-tests.json:30`: the README documents G2 as "wszystkie 17 `app/tests/*-ui-check.cjs`" and names individual browser tests, `quality/wplyw.json` maps 39 `app/tests/*-ui-check.cjs` paths, but `app/tests/` contains no `*-ui-check.cjs` file at all (10 `*.test.cjs` files) and `required-tests.json` has `"browser": []` (same on `origin/main`, so this is the committed state, not a local artifact). Why it matters: the whole documented browser/page-level layer of the gate cannot run, the impact map and README describe tests that do not exist, and `quality/run-gate.cjs:79` (`discover('-ui-check.cjs', …)`) therefore always finds an empty set — a green run says nothing about screens, PL/EN, photos or reports. Fix: either restore the browser tests, or align `README.md:11`, `wplyw.json` and `required-tests.json` with the G2 set that really exists.

- **MEDIUM** — `quality/summarize.cjs:3`, `:17-26` and `part()` (`:24-26`): the NOT RUN fallback iterates `manifest[kind]`, so a part whose mandatory list is empty contributes zero rows and can never be reported as NOT RUN; with `"browser": []` the summary contains no G2 rows at all and prints `## Quality Gate OEST: ✅ PASS` (verified by running `summarize.cjs` with an empty browser list and no `browser*.json`). This contradicts the file's own header ("Brak pliku wyników danej części = NOT RUN"), `quality/README.md:33`, and QG-002 ("CI cannot hide missing or incomplete results"), and it disagrees with `quality/run-gate.cjs:127`, whose `results.length` guard makes the same empty browser part report FAIL / exit 1 (verified) — the two halves of the gate do not agree on whether G2 ran. Fix: emit one explicit NOT RUN row per part when its list is empty or its result file is missing, so an absent part can never be silently PASS.

- **LOW** — `quality/run-gate.cjs:84-89`: the Playwright/browser pre-check (`przedTestami`) runs before the (possibly empty) test list is used, so `--part browser` with zero tests still launches Chromium and prints `::error title=Sprawdzenie wstępne::…` (verified: `browser: {"PASS":0,"FAIL":0,"SKIPPED":0,"NOT RUN":0} → FAIL`, exit 1, plus the pre-check error). Why it matters: a red CI annotation for a gate that has nothing to run hides the real reason (empty list) and trains people to ignore the annotation. Fix: skip the pre-check when `tests.length === 0` and report the empty list as the reason.

- **LOW** — `quality/check-ratchet.cjs:52` with `quality/run-gate.cjs:99` and `:110`: the `scenarios` control is dead code — no entry in `required-tests.json` has `scenarios`, `run-gate.cjs:99` declares `scenarios` and never assigns it, and `:110` therefore always omits the field, so the "scenarios check removed" error can never fire. Why it matters: a documented ratchet control gives a false sense of coverage and will mislead anyone auditing the gate. Fix: delete the dead field from both files, or populate `scenarios` in `record()` and in the manifest.

- **LOW** — `quality/required-tests.json:6-28` vs `app/tests/`: 10 test files exist on disk, 9 are listed — `app/tests/synchronizacja.test.cjs` is missing from `node`. It still runs (`quality/run-gate.cjs:28-33` `discover()` appends unregistered files and `:104` adds the "dopisz go do listy" note), so coverage is not lost, but the manifest understates the mandatory set and nothing ever fails on the drift. Why it matters: `required-tests.json` is the auditable list of criteria (README:72); a silently divergent list makes "what is mandatory" unanswerable. Fix: add `app/tests/synchronizacja.test.cjs` to `node`.

- **LOW** — `quality/konsola.cjs:14`: past `MAX = 50` errors the code does `bledy.length++` to keep counting, which grows the array with a hole at the appended index and relies on later filtering of holes. Why it matters: any consumer that iterates `bledy` without filtering hits `undefined` entries (a crash risk in the runner that decides FAIL), and the intent is not visible from the line. Fix: keep a separate `n_over` counter and leave the collected array untouched.

- **LOW** — `moduly/wzory/wzory.js:102` and `:114-115` (`zloz()`): the frame/middle composition assumes a well-formed middle `word/document.xml` — `sx.indexOf("<w:body")`, `sx.lastIndexOf("<w:sectPr")`, `body.lastIndexOf("<w:p>", m)` / `lastIndexOf("<w:p ", m)` and `body.indexOf("</w:p>", m)` are unguarded, so a missing marker silently yields a truncated or duplicated XML fragment (e.g. `slice(0, -1)`) instead of raising `REPORT_TEMPLATE_MISSING` / `REPORT_TEMPLATE_MIDDLE` / `REPORT_TEMPLATE_FRAME`. Why it matters: a bad `*-srodek.docx` then reaches the customer as a corrupt or wrong report instead of a clear error. Fix: check each marker index and throw the existing `REPORT_TEMPLATE_*` errors when it is not found.

- **LOW** — `moduly/zdjecia/zdjecia.js:305` (`sync()`): cleanup of files uploaded for a photo that was deleted mid-sync is `try { await drive.remove(orphans[o]); } catch (e) {}` — every error is swallowed and the orphan id is discarded when the next batch resets `orphans` (`:304`), while `enforce()` (`:248`) does handle errors (404 tolerated, others rethrown). Why it matters: one failed removal leaves a file on Google Drive forever with no record and no retry, silently consuming quota. Fix: collect ids whose removal failed and retry them on the next sync (or surface them in settings/logs) instead of an empty catch.

## Summary

- This part is mostly gate plumbing plus three small UI modules; the modules themselves are coherent and well documented, and `quality/tests/gate.test.cjs` (52 tests) passes.
- `npm --prefix app test` run after the audit: exit 0, 123 tests, 123 pass, 0 fail (no code changed).
- The strongest problem is the test-list ratchet: `redukcjaZaZgoda` is committed and unscoped, so removing a mandatory test now yields a warning and exit 0, contradicting README:9/:72.
- Second, the documented G2 layer does not exist: README:11 and `wplyw.json` describe 17/39 browser tests, `app/tests/` has none and `required-tests.json` has `"browser": []`.
- Third, the reporting hides that gap: `summarize.cjs` prints ✅ PASS with zero G2 rows for an empty part, while `run-gate.cjs --part browser` exits 1 — the gate disagrees with itself.
- Remaining items are small: dead `scenarios` control, one unregistered test file, an array-overflow hack in `konsola.cjs`, unguarded DOCX markers in `wzory.js`, and a swallowed Drive cleanup error in `zdjecia.js`.