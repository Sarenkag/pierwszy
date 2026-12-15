# Task wer11 (Grzegorz 15/12/2026: check every audit finding against the code): verify the findings of audit part 11 and write docs/audyt/weryfikacja-11.md

## Read (only these)
- `docs/audyt/czesc-11.md`
- `kolejka/PROJECT-RULES.md`
- `moduly/wzory/LEGENDA.md`
- `moduly/wzory/wzory.js`
- `moduly/zdjecia/zdjecia.js`
- `moduly/znacznik/README.md`
- `moduly/znacznik/znacznik.js`
- `quality/.gitignore`
- `quality/README.md`
- `quality/baselines/architecture.json`
- `quality/baselines/czcionka-przebieg.json`
- `quality/baselines/ionic.json`
- `quality/baselines/logika.json`
- `quality/baselines/moduly-zasady.json`
- `quality/baselines/pdf-z-docx.json`
- `quality/baselines/pl-en.json`
- `quality/baselines/word-pdf.json`
- `quality/baselines/wstecz-tabela.json`
- `quality/baselines/wtyczki-kontrakt.json`
- `quality/baselines/zasady.json`
- `quality/check-architecture.cjs`
- `quality/check-ratchet.cjs`
- `quality/inwentaryzacja-ppm.md`
- `quality/jedno-miejsce.json`
- `quality/klucz-podpisu.cjs`
- `quality/klucz-podpisu.json`
- `quality/kod.cjs`
- `quality/konsola.cjs`
- `quality/ochrona-main.sh`
- `quality/package.json`
- `quality/required-tests.json`
- `quality/run-gate.cjs`
- `quality/strona-inspekcji.cjs`
- `quality/summarize.cjs`
- `quality/tests/gate.test.cjs`
- `quality/wplyw-slad.cjs`
- `quality/wplyw.cjs`
- `quality/wplyw.json`

## Change / create
- `docs/audyt/weryfikacja-11.md` (NEW)

## What to do
- `docs/audyt/czesc-11.md` lists findings of an earlier audit. They were written by a model and nobody has checked them. Your job is to check each one against the code, not to find new problems.
- For every finding in the part, in the order of the part: open the file and the line or function it names, read the code around it, and decide one status:
- CONFIRMED: the code does exactly what the finding says and the effect it describes really follows.
- PARTLY: the code issue exists, but the effect is smaller or different than described (for example another path already handles it).
- NOT CONFIRMED: the code does not do what the finding says, the line is wrong, or another part of the code prevents the effect.
- For PARTLY and NOT CONFIRMED write one sentence why, naming the file and line that shows it. For CONFIRMED write the line you checked.
- When a finding names a file that is not in the Read list, read only that named file and nothing else.
- Check the whole path before you confirm: callers, a try or catch around the call, a guard earlier in the function. Example from a checked finding: HandoverPlugin.java:77 was PARTLY, because after a pause stopAudio still returns the audio recorded so far and frees the microphone.
- Write docs/audyt/weryfikacja-11.md: first line '# Verification of audit part 11', then one bullet per finding: status, severity from the part, file:line, the short title of the finding, and the reason sentence. End with a line with the counts: confirmed, partly, not confirmed.
- Change no other file.

## Done when
- `docs/audyt/weryfikacja-11.md` has one bullet for every finding of `docs/audyt/czesc-11.md` and the counts line.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
