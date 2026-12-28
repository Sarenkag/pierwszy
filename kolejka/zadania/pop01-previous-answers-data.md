# Task pop01 (Grzegorz 28/12/2026 "Masz moje tak ... co leży odłogiem, leci do kolejki"): pure function that finds the previous answer and its date for each question

## Read (only these)
- kolejka/PROJECT-RULES.md
- moduly/raporty/odtworz.js
- app/tests/backup-odtworz.test.cjs

## Change / create
- `moduly/raporty/poprzedni.js` (NEW)
- `app/tests/poprzedni.test.cjs` (NEW)

## Background
Grzegorz wants, under each question of every inspection, a read-only preview of the last answer given for that question and its date. This task only builds the data part; showing it on screen is a later task.
The phone archive (OESTRaporty.list()) returns report records shaped like `{ id, at, updated, folder: [building, kind], meta: { code, type, ppm, sentAt }, snap }`. `snap` can be null. When present, `snap.qk` is the array of question keys and `snap.states` is the array of answers at the same index (values such as "ok", "fail", "na", or "" for no answer).

## What to do
1. Create moduly/raporty/poprzedni.js with the same wrapper style as moduly/raporty/odtworz.js (module.exports in Node, `root.OESTPoprzedni` in the browser, 'use strict'). Start with a Polish header comment: what it does, `(moduly/raporty, zadanie pop01, Grzegorz 28/12/2026)`, and the API line.
2. Export `ostatnie(lista, opts)`, where `opts = { kod, typ }`:
   - take only records with `meta.code === opts.kod`, `meta.type === opts.typ`, and a `snap` that has arrays `qk` and `states`;
   - the time of a record is `meta.sentAt`, else `Date.parse(updated)`, else `at`, else 0;
   - go from the newest record to the oldest; for each index i, if `qk[i]` is not yet in the result and `states[i]` is a non-empty string, put `result[qk[i]] = { stan: states[i], data: "dd/mm/yyyy", t: time }`, the date in local time with zero-padded day and month;
   - return the result object (empty object `{}` when nothing matches, when `lista` is not an array, or when opts is missing). Never throw.
3. Create app/tests/poprzedni.test.cjs (node:test, node:assert, same style as backup-odtworz.test.cjs) with at least these tests: newest record wins for a question; an empty answer in the newest record falls back to the older record's answer and date; other code or other type is ignored; record with snap null is ignored; bad input returns {}; date format is dd/mm/yyyy.
4. Do not load the module in any HTML file and do not edit any other module. Change no other files. Finish with a one-line summary of what was changed.

## Done when
- `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` passes.
- `node -e "const P=require('./moduly/raporty/poprzedni.js');const t=new Date(2026,11,20,12).getTime();const r=P.ostatnie([{meta:{code:'A1',type:'tmv',sentAt:t},snap:{qk:['q1','q2'],states:['ok','']}},{meta:{code:'A1',type:'tmv',sentAt:t-864e5},snap:{qk:['q2'],states:['fail']}}],{kod:'A1',typ:'tmv'});if(r.q1.stan!=='ok'||r.q1.data!=='20/12/2026'||r.q2.stan!=='fail'||r.q2.data!=='19/12/2026')throw JSON.stringify(r)"` prints nothing.
- `node -e "const P=require('./moduly/raporty/poprzedni.js');if(JSON.stringify(P.ostatnie(null))!=='{}')throw 'bad'"` prints nothing.
