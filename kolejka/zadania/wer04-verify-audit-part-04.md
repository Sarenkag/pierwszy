# Task wer04 (Grzegorz 15/12/2026: check every audit finding against the code): verify the findings of audit part 4 and write docs/audyt/weryfikacja-04.md

## Read (only these)
- `docs/audyt/czesc-04.md`
- `kolejka/PROJECT-RULES.md`
- `app/www/questions-proposals.json`
- `app/www/questions-store.js`
- `app/www/questions-ui.js`
- `app/www/reactive-core.js`
- `app/www/reactive-kreator.js`
- `app/www/reactive-report.js`
- `app/www/reactive-store.js`
- `app/www/reactive-szablony.js`
- `app/www/reactive-tree.js`
- `app/www/reactive-vantify.js`

## Change / create
- `docs/audyt/weryfikacja-04.md` (NEW)

## What to do
- `docs/audyt/czesc-04.md` lists findings of an earlier audit. They were written by a model and nobody has checked them. Your job is to check each one against the code, not to find new problems.
- For every finding in the part, in the order of the part: open the file and the line or function it names, read the code around it, and decide one status:
- CONFIRMED: the code does exactly what the finding says and the effect it describes really follows.
- PARTLY: the code issue exists, but the effect is smaller or different than described (for example another path already handles it).
- NOT CONFIRMED: the code does not do what the finding says, the line is wrong, or another part of the code prevents the effect.
- For PARTLY and NOT CONFIRMED write one sentence why, naming the file and line that shows it. For CONFIRMED write the line you checked.
- When a finding names a file that is not in the Read list, read only that named file and nothing else.
- Check the whole path before you confirm: callers, a try or catch around the call, a guard earlier in the function. Example from a checked finding: HandoverPlugin.java:77 was PARTLY, because after a pause stopAudio still returns the audio recorded so far and frees the microphone.
- Write docs/audyt/weryfikacja-04.md: first line '# Verification of audit part 4', then one bullet per finding: status, severity from the part, file:line, the short title of the finding, and the reason sentence. End with a line with the counts: confirmed, partly, not confirmed.
- Change no other file.

## Done when
- `docs/audyt/weryfikacja-04.md` has one bullet for every finding of `docs/audyt/czesc-04.md` and the counts line.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
