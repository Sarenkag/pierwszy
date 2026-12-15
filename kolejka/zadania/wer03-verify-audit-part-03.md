# Task wer03 (Grzegorz 15/12/2026: check every audit finding against the code): verify the findings of audit part 3 and write docs/audyt/weryfikacja-03.md

## Read (only these)
- `docs/audyt/czesc-03.md`
- `kolejka/PROJECT-RULES.md`
- `app/www/keys.css`
- `app/www/keys.js`
- `app/www/module-adapters.js`
- `app/www/plan-tb.js`
- `app/www/pogoda.js`
- `app/www/powertrace-core.js`
- `app/www/powertrace-store.js`
- `app/www/powertrace.css`
- `app/www/powertrace.js`
- `app/www/ppm-ui.js`
- `app/www/ppm.js`
- `app/www/questions-api.js`
- `app/www/questions-core.js`
- `app/www/questions-proposals.js`

## Change / create
- `docs/audyt/weryfikacja-03.md` (NEW)

## What to do
- `docs/audyt/czesc-03.md` lists findings of an earlier audit. They were written by a model and nobody has checked them. Your job is to check each one against the code, not to find new problems.
- For every finding in the part, in the order of the part: open the file and the line or function it names, read the code around it, and decide one status:
- CONFIRMED: the code does exactly what the finding says and the effect it describes really follows.
- PARTLY: the code issue exists, but the effect is smaller or different than described (for example another path already handles it).
- NOT CONFIRMED: the code does not do what the finding says, the line is wrong, or another part of the code prevents the effect.
- For PARTLY and NOT CONFIRMED write one sentence why, naming the file and line that shows it. For CONFIRMED write the line you checked.
- When a finding names a file that is not in the Read list, read only that named file and nothing else.
- Check the whole path before you confirm: callers, a try or catch around the call, a guard earlier in the function. Example from a checked finding: HandoverPlugin.java:77 was PARTLY, because after a pause stopAudio still returns the audio recorded so far and frees the microphone.
- Write docs/audyt/weryfikacja-03.md: first line '# Verification of audit part 3', then one bullet per finding: status, severity from the part, file:line, the short title of the finding, and the reason sentence. End with a line with the counts: confirmed, partly, not confirmed.
- Change no other file.

## Done when
- `docs/audyt/weryfikacja-03.md` has one bullet for every finding of `docs/audyt/czesc-03.md` and the counts line.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
