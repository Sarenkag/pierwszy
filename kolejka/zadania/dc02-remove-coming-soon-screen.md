# Task dc02 (Grzegorz 23/12/2026 17:47 "Tak, poproszę": remove dead code): remove the dead screen "soon"

Needs dc01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/ekrany/ekrany.json` (lines 10-15)
- `quality/baselines/ionic.json` (entry `IONIC|ekran|soon`)

## Change / create
- `moduly/ekrany/ekrany.json`
- `quality/baselines/ionic.json`

## Background
- The screen with id `soon` (`Wkrótce`) has no way in; its note says it is a dead screen to remove. The screens `soon/handover`, `soon/keys`, `soon/powertrace`, `soon/powertrace/plan-tb` and `soon/powertrace/trace` are real departments (Keys, Handover, Power trace) and stay, and so does the section `v-soon` in index.html that they use.

## What to do
- In `moduly/ekrany/ekrany.json` remove only the object whose id is exactly `soon`. Keep every `soon/...` entry and the file valid JSON.
- In `quality/baselines/ionic.json` remove only the object with id `IONIC|ekran|soon`. Keep the file valid JSON.
- Do not touch `app/www/index.html`, Keys, Handover, Power trace or the knowledge base.
- Do not change texts, logic or data of anything that stays. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself. Delete files as plain file deletes, no git.
- At the end write one line: what you removed and where, or that it was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
