# Task fx01 (CI of PR 298, after ui14a approved by Grzegorz 22/12/2026): the report browser check clicks OK in the new window

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/tests/raport-ui-check.cjs` (line 37)
- `moduly/szkielet/src/czesci/Okno.vue` (line 20: the OK button has `data-okno="ok"`)

## Change / create
- `app/tests/raport-ui-check.cjs`

## Background
- ui14a moved the sending settings window (`#sendCfg`) from the old own window `.oest-ask` to `OESTCzesci.okno` (`Okno.vue` in an `ion-modal`). The check still clicks `.oest-ask [data-a="ok"]`, which no longer exists, so CI times out after 30 s.

## What to do
- In `app/tests/raport-ui-check.cjs` line 37 replace only the selector `.oest-ask [data-a="ok"]` with `ion-modal [data-okno="ok"]`. Change nothing else in the test: same steps, same assertions, same waits.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where.

## Done when
- `grep -n "oest-ask" app/tests/raport-ui-check.cjs` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
