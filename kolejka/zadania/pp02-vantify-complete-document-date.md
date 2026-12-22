# Task pp02 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, point 3): the file sent with Vantify Complete gets a document date 5 minutes back, as attach does

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/vantify-akcje.js`
- `app/tests/bot-vantify.test.cjs`
- `app/tests/nap009.test.cjs`
- `quality/required-tests.json`

## Change / create
- `app/www/vantify-akcje.js`
- `app/tests/pp02.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
Vantify refuses a `documentDate` later than its own clock. `attach` already uses `docDate(o.date)` (5 minutes back, whole minute). `complete` still sends the file with `documentDate = fmt(o.date, t._date)`, so a phone clock slightly ahead of the server gets a refusal.

## What to do
- `app/www/vantify-akcje.js`, function `complete(t, o)`: in the `b.files` line change `it.documentDate = fmt(o.date, t._date);` to `it.documentDate = fmt(docDate(o.date), t._date);`. Keep `b.completionDate = fmt(o.date, t._date);` as it is.
- In the comment above `function docDate` change the words `// documentDate nie może` to `// documentDate (attach i pliki przy Complete – przegląd 07/12/2026, pkt 3) nie może`. Change nothing else in this file.
- Create `app/tests/pp02.test.cjs` with `node:test` and `node:assert/strict`, and this test:
  `test("Complete: data pliku nie z przyszłości – 5 min wcześniej, pełna minuta (jak attach)", () => { const A = require("../www/vantify-akcje.js"), teraz = Date.now(); const t = A.built("complete", {}), b = A.complete(t, { date: new Date(teraz), files: [{ title: "Job Sheet", href: "/files/1" }] }); assert.equal(b.files.length, 1); assert.equal(b.files[0].documentDate, A.fmt(A.docDate(new Date(teraz)), t._date)); assert.equal(b.files[0].documentDate, A.attach(A.built("attach", {}), { date: new Date(teraz), href: "/files/1" }).documentDate); assert.notEqual(b.files[0].documentDate, A.fmt(new Date(teraz), t._date)); });`
  This test fails without the change.
- Add `app/tests/pp02.test.cjs` to `quality/required-tests.json` in the same form as the other entries.
- `app/tests/bot-vantify.test.cjs` and `app/tests/nap009.test.cjs` stay as they are and green. Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pp02.test.cjs` passes.
