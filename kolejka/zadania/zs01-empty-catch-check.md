# Task zs01 (Grzegorz 15/12/2026: switch on the checks after the fixes): a test fails on any empty catch without a reason

Needs zj01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`
- `app/scripts/check-lang.js`
- `app/scripts/copy-web.js`
- `app/package.json`

## Change / create
- `app/tests/puste-catch.test.cjs` (NEW)

## What to do
- This is item 4 of `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`. The empty catch blocks were fixed or marked by tasks zc01 to zc11.
- Write `app/tests/puste-catch.test.cjs` with `node:test`, `node:assert`, `fs` and `path` only. It walks `.js`, `.vue` and `.html` files under `app/www`, `moduly` and `inspekcje` (paths from the repository root, which is two folders up from the test file).
- Skip the generated copies `app/www/moduly` and `app/www/inspekcje` (made by `app/scripts/copy-web.js`), every `node_modules`, every `lib` folder and every `.min.js` file.
- It fails when a line has an empty catch, `catch {}`, `catch (e) {}`, `.catch(function () {})`, `.catch(() => {})`, `.catch(() => null)`, `.catch(() => undefined)` or `.catch(() => 0)`, and the same line has no `blad-ok` comment. The failure message lists every such place as `file:line`.
- The only exception is the `blad-ok` comment on the same line, the same idea as `i18n-ok` in `app/scripts/check-lang.js`. Write that rule in one comment at the top of the test: a future change that needs a silent catch adds `// blad-ok: reason` on that line.
- You may change only the new test file. If the test finds places the earlier tasks missed, leave them: the test fails and the queue reports it, which is the right result.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass, the new one too).
