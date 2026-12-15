# Task wer13 (Grzegorz 15/12/2026: one checked list of all audit findings): join the 12 verification files into docs/audyt/WERYFIKACJA.md

Needs wer01, wer02, wer03, wer04, wer05, wer06, wer07, wer08, wer09, wer10, wer11, wer12.

## Read (only these)
- `docs/audyt/RAPORT.md`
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

## Change / create
- `docs/audyt/WERYFIKACJA.md` (NEW)

## What to do
- Read the 12 verification files and `docs/audyt/RAPORT.md`. Do not read code files.
- Claude already checked these findings in the code; their results replace the model results for the same finding:
- CONFIRMED: vantify-auto.js:18-19 (time stamp saved before sync), zdjecia-ui.js:36-38 (Drive upload error swallowed), home.js:51 and :66 (tiles keep old counts), raporty.js:134 with :84 and przegladarka.js:114 (report without PDF blocks the queue), questions-store.js:9 (opening questions schedules a Drive upload), synchronizacja.js scal and wygrywa (no test), i-zdjecia.js addFiles and akcjaZdjecia (pendingPh stays above 0).
- PARTLY: bot.js:118-126 and :75-83 (state is lost on an unexpected error, but a retry leaves a loose file in Vantify, not a second attachment); HandoverPlugin.java:77 (stopAudio after a pause still returns the audio and frees the microphone; AUDIO_BUSY stays only when the page never calls stopAudio).
- Write `docs/audyt/WERYFIKACJA.md` with these sections in this order:
- '# Checked audit findings' and a line with the counts: all findings, confirmed, partly, not confirmed.
- '## Priorities: Drive and Vantify sync, counters and statuses' with every finding about Drive sync, Vantify sync, the Vantify bot, counters, badges and statuses shown in the app, CONFIRMED first, then PARTLY, then NOT CONFIRMED.
- '## All other findings' sorted by status (CONFIRMED, PARTLY, NOT CONFIRMED) and inside each status by severity (HIGH, MEDIUM, LOW).
- One bullet per finding: status, severity, file:line, short title, and for PARTLY or NOT CONFIRMED the reason sentence from the verification file.
- A finding that two parts report goes in once. Keep every file path and line exactly as the verification files give them. Add no new finding.
- Change no other file.

## Done when
- `docs/audyt/WERYFIKACJA.md` exists with the counts line and both sections.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
