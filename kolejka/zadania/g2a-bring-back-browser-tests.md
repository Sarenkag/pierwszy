# Task g2a (Grzegorz 17/12/2026 01:34, night batch approved; coordinator list point 2): bring back two browser tests so the G2 gate really runs

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/required-tests.json`
- `quality/run-gate.cjs`
- `quality/summarize.cjs`
- `.github/workflows/quality-gate.yml`

## Change / create
- `app/tests/przegladarka.cjs` (NEW)
- `app/tests/ionic-pomoc.cjs` (NEW)
- `app/tests/ppm-lista.cjs` (NEW)
- `app/tests/raport-tresc.cjs` (NEW)
- `app/tests/raport-ui-check.cjs` (NEW)
- `app/tests/formularz-ptaszek-ui-check.cjs` (NEW)
- `quality/required-tests.json`
- `.github/workflows/quality-gate.yml`

## What to do
- Background: the G2 list in `quality/required-tests.json` ("browser": []) is empty since commit f526b62 (25/11/2026), so the Quality Gate summary now shows G2 as NOT RUN and fails. The two tests below were updated for the Ionic screens on 25/11/2026 (commit 004ff7f) and deleted later that day. They cover the main inspection flow: open an inspection, fill it, press Send, check that Word and PDF are in the queue; and the form tick.
- Create each of the six `app/tests` files with exactly the content it had in commit f526b62^. Get the content with `git show f526b62^:app/tests/<name>` for each name in the Change list and write it to the same path. Do not rewrite them by hand.
  - `przegladarka.cjs`: the Playwright helper with the LibreOffice plugin that both tests load.
  - `ionic-pomoc.cjs`: helpers for typing, ticking and choosing in Ionic fields.
  - `ppm-lista.cjs`: reads the real PPM inspection list from `app/www/ppm.js`.
  - `raport-tresc.cjs`: reads the text and pictures of the Word and PDF reports.
  - `raport-ui-check.cjs` and `formularz-ptaszek-ui-check.cjs`: the two tests.
- `.github/workflows/quality-gate.yml`: add back the job `g2` exactly as it was in `git show f526b62^:.github/workflows/quality-gate.yml`, with one change: the matrix line becomes `grupa: [wspolne, raport-ui-check.cjs]`. Put `g2` back into `needs` of the `quality-gate` job, so it reads `needs: [g0, g1, g2]`. Change nothing else in the workflow.
- `quality/required-tests.json`: replace `"browser": []` with these two entries, keeping the rest of the file as it is:
  - `{ "file": "app/tests/raport-ui-check.cjs", "passMarker": "raport-ui-check: ", "timeoutSec": 900, "scenarios": "ppm-inspections", "osobno": true }`
  - `{ "file": "app/tests/formularz-ptaszek-ui-check.cjs", "passMarker": "FORMULARZ-PTASZEK PASS", "timeoutSec": 600 }`
- If a restored test file needs another helper file from `app/tests` that does not exist now, stop and write which file is missing. Do not invent it.
- Do not change any other test, threshold, time limit or check. Do not lower or skip anything in the gate.
- At the end write one line: which files you created or changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const d=require('./quality/required-tests.json');if(d.browser.length!==2)process.exit(1)"` exits 0.
