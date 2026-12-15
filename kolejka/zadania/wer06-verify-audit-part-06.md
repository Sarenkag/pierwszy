# Task wer06 (Grzegorz 15/12/2026: check every audit finding against the code): verify the findings of audit part 6 and write docs/audyt/weryfikacja-06.md

## Read (only these)
- `docs/audyt/czesc-06.md`
- `kolejka/PROJECT-RULES.md`
- `app/www/wersja.js`
- `app/www/zdjecia-ui.js`
- `docs/ARCHITECTURE.md`
- `docs/CALENDAR_HANDOFF.md`
- `docs/DESIGN-SYSTEM.md`
- `docs/HANDOVER_HANDOFF.md`
- `docs/KEYS_HANDOFF.md`
- `docs/POWERTRACE_HANDOFF.md`
- `docs/PRODUCT.md`
- `docs/PYTANIA_HANDOFF.md`
- `docs/QUALITY.md`
- `docs/REACTIVE_HANDOFF.md`
- `docs/SETTINGS_HANDOFF.md`
- `docs/ZALEZNOSCI.md`
- `docs/ZASADY.md`
- `docs/podzial-modulow.md`
- `docs/settings-plan.md`
- `docs/settings-progress.md`
- `docs/superpowers/plans/2026-10-31-keys.md`
- `docs/superpowers/plans/2026-10-31-powertrace.md`
- `docs/superpowers/plans/2026-10-31-questions.md`
- `docs/superpowers/plans/2026-11-01-reactive.md`
- `inspekcje/Code.gs.txt`
- `inspekcje/README.md`
- `inspekcje/flush.js`
- `inspekcje/form-ui.css`
- `inspekcje/form-ui.js`
- `inspekcje/i-checklista.js`
- `inspekcje/i-ekrany.js`
- `inspekcje/i-flushing.js`
- `inspekcje/i-formularz.js`

## Change / create
- `docs/audyt/weryfikacja-06.md` (NEW)

## What to do
- `docs/audyt/czesc-06.md` lists findings of an earlier audit. They were written by a model and nobody has checked them. Your job is to check each one against the code, not to find new problems.
- For every finding in the part, in the order of the part: open the file and the line or function it names, read the code around it, and decide one status:
- CONFIRMED: the code does exactly what the finding says and the effect it describes really follows.
- PARTLY: the code issue exists, but the effect is smaller or different than described (for example another path already handles it).
- NOT CONFIRMED: the code does not do what the finding says, the line is wrong, or another part of the code prevents the effect.
- For PARTLY and NOT CONFIRMED write one sentence why, naming the file and line that shows it. For CONFIRMED write the line you checked.
- When a finding names a file that is not in the Read list, read only that named file and nothing else.
- Check the whole path before you confirm: callers, a try or catch around the call, a guard earlier in the function. Example from a checked finding: HandoverPlugin.java:77 was PARTLY, because after a pause stopAudio still returns the audio recorded so far and frees the microphone.
- Write docs/audyt/weryfikacja-06.md: first line '# Verification of audit part 6', then one bullet per finding: status, severity from the part, file:line, the short title of the finding, and the reason sentence. End with a line with the counts: confirmed, partly, not confirmed.
- Change no other file.

## Done when
- `docs/audyt/weryfikacja-06.md` has one bullet for every finding of `docs/audyt/czesc-06.md` and the counts line.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
