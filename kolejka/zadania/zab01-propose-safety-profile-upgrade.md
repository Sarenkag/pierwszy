# Task zab01 (Grzegorz 15/12/2026: suggest a better safety profile that prevents the found bugs but never freezes the app): write docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md

Needs wer13.

## Read (only these)
- `docs/audyt/RAPORT.md`
- `docs/audyt/WERYFIKACJA.md`
- `docs/audyt/weryfikacja-01.md`
- `docs/audyt/weryfikacja-02.md`
- `docs/audyt/weryfikacja-03.md`
- `docs/audyt/weryfikacja-04.md`
- `docs/audyt/weryfikacja-05.md`
- `docs/audyt/weryfikacja-06.md`
- `docs/audyt/weryfikacja-07.md`
- `docs/audyt/weryfikacja-08.md`
- `docs/audyt/weryfikacja-09.md`
- `docs/audyt/weryfikacja-10.md`
- `docs/audyt/weryfikacja-11.md`
- `docs/audyt/weryfikacja-12.md`
- `kolejka-profil.json`
- `kolejka/PROJECT-RULES.md`
- `app/package.json`
- `app/scripts/check-lang.js`
- `app/tests/bot-vantify.test.cjs`
- `app/tests/flush.test.cjs`
- `app/tests/model.test.cjs`
- `app/tests/notatki-glos.test.cjs`
- `app/tests/raporty-wysylka.test.cjs`
- `app/tests/raporty.test.cjs`
- `app/tests/report-template.test.cjs`
- `app/tests/synchronizacja.test.cjs`
- `app/tests/wysylka-kolejka.test.cjs`
- `app/tests/zdjecia.test.cjs`

## Change / create
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md` (NEW)

## What to do
- This is a proposal only. Change no code, no test, no profile, no rule file.
- The safety profile of this app is: `kolejka-profil.json` (which folders a step may change, the check command, time limits), `kolejka/PROJECT-RULES.md` (rules every step reads), the app tests in `app/tests` run by `npm --prefix app test`, and the language check in `app/scripts/check-lang.js`.
- The verification log is the 12 files `docs/audyt/weryfikacja-NN.md` and the joined list `docs/audyt/WERYFIKACJA.md`. All 13 verification steps passed their checks on the first try in 2.7 to 9.3 minutes each, so the log shows no queue failures; use the findings and their reasons.
- Group the CONFIRMED and PARTLY findings into kinds of bug, for example: an error swallowed without a message, a time stamp saved before the work is done, a counter that is not refreshed, a queue blocked by one bad item, logic with no test.
- For each kind, propose one change to the safety profile that would have caught it or stopped it: a new rule line for `kolejka/PROJECT-RULES.md`, a new test or test helper in `app/tests`, a new check in `app/scripts/check-lang.js` or a new script run by `npm --prefix app test`, or a change in `kolejka-profil.json`.
- The main condition from Grzegorz: the checks must stop the found kinds of bug in future work, but must not block development. A check must never freeze the app in its present state. So:
- Do not propose snapshot tests of whole screens or files, lists of allowed files, bans on changing a module, or limits that a normal new feature would break.
- Prefer checks on behaviour (an error must reach the person, a stamp is saved only after success, one failed item does not stop the rest) over checks on exact code text.
- Every new check must say how a future change that needs to break it updates it in one place, with a reason line.
- Write `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md` with these sections in this order:
- "# Proposed safety profile upgrade" and one line: how many kinds of bug, how many proposed changes.
- "## Changes in order of value": a numbered list; first the changes that protect Drive and Vantify sync, counters and statuses.
- Each item has exactly these bullets: the change (where and what, in one or two sentences), the problem it solves (kind of bug and the finding file:line from `docs/audyt/WERYFIKACJA.md`), why it does not block development, cost (small, medium or large).
- "## Not proposed": checks you considered and rejected because they would freeze the app, each with one reason sentence.
- Keep every file path and line exactly as the verification files give them. Add no new finding.

## Done when
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md` exists with the three sections and every item has the four bullets.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
