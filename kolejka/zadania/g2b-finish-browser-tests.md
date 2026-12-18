# Task g2b (finishes g2a, Grzegorz 17/12/2026 night batch approval): restore the PDF reader helper and put the two browser tests back into G2

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/required-tests.json`
- `.github/workflows/quality-gate.yml`
- `app/tests/raport-tresc.cjs`

## Change / create
- `app/tests/pdf-czytaj.mjs` (NEW)
- `quality/required-tests.json`
- `.github/workflows/quality-gate.yml`

## What to do
- Background: task g2a restored six browser-test files in `app/tests` and stopped, because `app/tests/raport-tresc.cjs` runs `app/tests/pdf-czytaj.mjs`, which was deleted in commit f526b62 (25/11/2026). The library it uses, `pdfjs-dist`, is still in `app/package.json`. The G2 list in `quality/required-tests.json` is still empty, so the Quality Gate shows G2 as NOT RUN and fails.
- `app/tests/pdf-czytaj.mjs`: create it with exactly the content it had in commit f526b62^. Get it with `git show f526b62^:app/tests/pdf-czytaj.mjs` and write it to the same path. Do not rewrite it by hand.
- `.github/workflows/quality-gate.yml`: add back the job `g2` exactly as it was in `git show f526b62^:.github/workflows/quality-gate.yml`, with one change: the matrix line becomes `grupa: [wspolne, raport-ui-check.cjs]`. Put `g2` back into `needs` of the `quality-gate` job, so it reads `needs: [g0, g1, g2]`. Change nothing else in the workflow.
- `quality/required-tests.json`: replace `"browser": []` with these two entries, keeping the rest of the file as it is:
  - `{ "file": "app/tests/raport-ui-check.cjs", "passMarker": "raport-ui-check: ", "timeoutSec": 900, "scenarios": "ppm-inspections", "osobno": true }`
  - `{ "file": "app/tests/formularz-ptaszek-ui-check.cjs", "passMarker": "FORMULARZ-PTASZEK PASS", "timeoutSec": 600 }`
- Do not change the six test files g2a restored, any other test, threshold, time limit or check. Do not lower or skip anything in the gate.
- At the end write one line: which files you created or changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const d=require('./quality/required-tests.json');if(d.browser.length!==2)process.exit(1)"` exits 0.
- `node -e "const s=require('fs').readFileSync('.github/workflows/quality-gate.yml','utf8');if(!/needs: \[g0, g1, g2\]/.test(s)||!require('fs').existsSync('app/tests/pdf-czytaj.mjs'))process.exit(1)"` exits 0.
