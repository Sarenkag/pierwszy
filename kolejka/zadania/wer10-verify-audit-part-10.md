# Task wer10 (Grzegorz 15/12/2026: check every audit finding against the code): verify the findings of audit part 10 and write docs/audyt/weryfikacja-10.md

## Read (only these)
- `docs/audyt/czesc-10.md`
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/inspekcja/Start.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Wysylka.vue`
- `moduly/szkielet/src/ekrany/plan-tb/NowaKropka.vue`
- `moduly/szkielet/src/ekrany/pytania/Baza.vue`
- `moduly/szkielet/src/ekrany/pytania/Edytor.vue`
- `moduly/szkielet/src/ekrany/pytania/Inspekcje.vue`
- `moduly/szkielet/src/ekrany/pytania/Pola.vue`
- `moduly/szkielet/src/ekrany/reactive/Chipy.vue`
- `moduly/szkielet/src/ekrany/reactive/DodajPozycje.vue`
- `moduly/szkielet/src/ekrany/reactive/KartaUrzadzenia.vue`
- `moduly/szkielet/src/ekrany/reactive/Nagrania.vue`
- `moduly/szkielet/src/ekrany/reactive/Pole.vue`
- `moduly/szkielet/src/ekrany/reactive/PrzyciskiListy.vue`
- `moduly/szkielet/src/ekrany/reactive/Wiecej.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaNotatki.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaZamkniecie.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaZdjecia.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaZlecenie.vue`
- `moduly/szkielet/src/ekrany/reactive/Zdjecia.vue`
- `moduly/szkielet/src/ekrany/reactive/Zdjecie.vue`
- `moduly/szkielet/src/ekrany/reactive/ikony.js`
- `moduly/szkielet/src/ionic.js`
- `moduly/szkielet/src/main.js`
- `moduly/szkielet/src/szkielet.css`
- `moduly/wiedza/README.md`
- `moduly/wiedza/wiedza.js`
- `moduly/word-pdf/README.md`
- `moduly/word-pdf/word-pdf.js`
- `moduly/word/README.md`
- `moduly/word/word.js`
- `moduly/wyglad/README.md`
- `moduly/wyglad/wyglad.css`
- `moduly/wyglad/wyglad.js`
- `moduly/wysylka/README.md`
- `moduly/wysylka/wysylka.js`

## Change / create
- `docs/audyt/weryfikacja-10.md` (NEW)

## What to do
- `docs/audyt/czesc-10.md` lists findings of an earlier audit. They were written by a model and nobody has checked them. Your job is to check each one against the code, not to find new problems.
- For every finding in the part, in the order of the part: open the file and the line or function it names, read the code around it, and decide one status:
- CONFIRMED: the code does exactly what the finding says and the effect it describes really follows.
- PARTLY: the code issue exists, but the effect is smaller or different than described (for example another path already handles it).
- NOT CONFIRMED: the code does not do what the finding says, the line is wrong, or another part of the code prevents the effect.
- For PARTLY and NOT CONFIRMED write one sentence why, naming the file and line that shows it. For CONFIRMED write the line you checked.
- When a finding names a file that is not in the Read list, read only that named file and nothing else.
- Check the whole path before you confirm: callers, a try or catch around the call, a guard earlier in the function. Example from a checked finding: HandoverPlugin.java:77 was PARTLY, because after a pause stopAudio still returns the audio recorded so far and frees the microphone.
- Write docs/audyt/weryfikacja-10.md: first line '# Verification of audit part 10', then one bullet per finding: status, severity from the part, file:line, the short title of the finding, and the reason sentence. End with a line with the counts: confirmed, partly, not confirmed.
- Change no other file.

## Done when
- `docs/audyt/weryfikacja-10.md` has one bullet for every finding of `docs/audyt/czesc-10.md` and the counts line.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
