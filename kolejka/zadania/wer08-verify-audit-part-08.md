# Task wer08 (Grzegorz 15/12/2026: check every audit finding against the code): verify the findings of audit part 8 and write docs/audyt/weryfikacja-08.md

## Read (only these)
- `docs/audyt/czesc-08.md`
- `kolejka/PROJECT-RULES.md`
- `moduly/ekrany/ekrany.json`
- `moduly/eksport-vantify/README.md`
- `moduly/eksport-vantify/eksport-vantify.js`
- `moduly/kafelek/README.md`
- `moduly/kafelek/kafelek.js`
- `moduly/klocek/README.md`
- `moduly/klocek/klocek.js`
- `moduly/konto/konto.js`
- `moduly/ladowanie/README.md`
- `moduly/ladowanie/ladowanie.js`
- `moduly/model/README.md`
- `moduly/model/model.js`
- `moduly/narzedzia/narzedzia.js`
- `moduly/notatki/README.md`
- `moduly/notatki/glos.js`
- `moduly/notatki/notatki.js`
- `moduly/nowosci/README.md`
- `moduly/nowosci/nowosci.js`
- `moduly/odczyt/README.md`
- `moduly/odczyt/odczyt.js`
- `moduly/podmien/README.md`
- `moduly/podmien/podmien.js`
- `moduly/pole-email/README.md`
- `moduly/pole-email/pole-email.js`
- `moduly/powrot/powrot.js`
- `moduly/przycisk/README.md`
- `moduly/przycisk/przycisk.js`
- `moduly/raporty/przegladarka.js`
- `moduly/raporty/raporty.js`
- `moduly/synchronizacja/README.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/szkielet/PRZEPIS.md`
- `moduly/szkielet/src/Rama.vue`
- `moduly/szkielet/src/czesci.js`
- `moduly/szkielet/src/czesci/Akcja.stories.js`
- `moduly/szkielet/src/czesci/AkcjeEkranu.stories.js`
- `moduly/szkielet/src/czesci/AkcjeEkranu.vue`
- `moduly/szkielet/src/czesci/Aparat.vue`
- `moduly/szkielet/src/czesci/AparatPunktu.vue`
- `moduly/szkielet/src/czesci/Awatar.vue`
- `moduly/szkielet/src/czesci/DodajZdjecie.vue`
- `moduly/szkielet/src/czesci/Dzwonek.vue`
- `moduly/szkielet/src/czesci/EdytorZdjec.vue`
- `moduly/szkielet/src/czesci/Filtr.stories.js`
- `moduly/szkielet/src/czesci/Filtr.vue`
- `moduly/szkielet/src/czesci/GornyPasek.stories.js`
- `moduly/szkielet/src/czesci/GornyPasek.vue`
- `moduly/szkielet/src/czesci/GrupaPytan.stories.js`
- `moduly/szkielet/src/czesci/GrupaPytan.vue`
- `moduly/szkielet/src/czesci/InfoInspekcji.stories.js`
- `moduly/szkielet/src/czesci/InfoInspekcji.vue`
- `moduly/szkielet/src/czesci/Kafel.stories.js`
- `moduly/szkielet/src/czesci/Kafel.vue`
- `moduly/szkielet/src/czesci/KafelZdjecia.vue`
- `moduly/szkielet/src/czesci/Kafelki.stories.js`

## Change / create
- `docs/audyt/weryfikacja-08.md` (NEW)

## What to do
- `docs/audyt/czesc-08.md` lists findings of an earlier audit. They were written by a model and nobody has checked them. Your job is to check each one against the code, not to find new problems.
- For every finding in the part, in the order of the part: open the file and the line or function it names, read the code around it, and decide one status:
- CONFIRMED: the code does exactly what the finding says and the effect it describes really follows.
- PARTLY: the code issue exists, but the effect is smaller or different than described (for example another path already handles it).
- NOT CONFIRMED: the code does not do what the finding says, the line is wrong, or another part of the code prevents the effect.
- For PARTLY and NOT CONFIRMED write one sentence why, naming the file and line that shows it. For CONFIRMED write the line you checked.
- When a finding names a file that is not in the Read list, read only that named file and nothing else.
- Check the whole path before you confirm: callers, a try or catch around the call, a guard earlier in the function. Example from a checked finding: HandoverPlugin.java:77 was PARTLY, because after a pause stopAudio still returns the audio recorded so far and frees the microphone.
- Write docs/audyt/weryfikacja-08.md: first line '# Verification of audit part 8', then one bullet per finding: status, severity from the part, file:line, the short title of the finding, and the reason sentence. End with a line with the counts: confirmed, partly, not confirmed.
- Change no other file.

## Done when
- `docs/audyt/weryfikacja-08.md` has one bullet for every finding of `docs/audyt/czesc-08.md` and the counts line.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
