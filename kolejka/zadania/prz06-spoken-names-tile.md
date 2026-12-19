# Task prz06 (Grzegorz 19/12/2026: "dla qwena do kolejki"; code review 07/12/2026, report 3 points 9 and 11): name the tile numbers and two icon buttons

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/czesci/Klocek.vue`
- `moduly/szkielet/src/ekrany/Ai.vue`
- `moduly/szkielet/src/ekrany/reactive/Nagrania.vue`

## Change / create
- `moduly/szkielet/src/czesci/Klocek.vue`
- `moduly/szkielet/src/ekrany/Ai.vue`
- `moduly/szkielet/src/ekrany/reactive/Nagrania.vue`

## Background
In the list tile the icons next to the numbers are hidden from the screen reader, so it reads bare numbers such as "3, 5/9". Two icon buttons have no name or a name that does not change.

## What to do
- `Klocek.vue`, row 3 (the loop over `widoczne`): add the function `nazwaIkony(rodzaj)` in the script. It returns `props.T('Zdjęcia', 'Photos')` for `zdjecia`, `props.T('Pytania', 'Questions')` for `pytania`, `props.T('Usterki', 'Issues')` for `usterki`, `props.T('Notatki', 'Notes')` for `notatki`, `props.T('Wysyłka', 'Sending')` for `wysylka`, `props.T('Częstotliwość', 'Frequency')` for `czest`, `props.T('Formularz', 'Form')` for `dokument`, and `undefined` for any other value.
  - On the two icons in this loop replace `aria-hidden="true"` with `:aria-label="nazwaIkony(x.rodzaj)"` and `:aria-hidden="nazwaIkony(x.rodzaj) ? undefined : 'true'"`.
  - For `usterki` without a number (`pusty(x)` is true) the icon stays hidden: `:aria-hidden="pusty(x) ? 'true' : undefined"`.
- `Klocek.vue`, row 2, the icon with `v-if="k.formularz"`: its `aria-label` says the state. For `'ok'`: `T('Zdjęcie formularza: dodane', 'Form photo: added')`. For `'blad'`: `T('Zdjęcie formularza: brak, wymagane', 'Form photo: missing, required')`. For any other value: `T('Zdjęcie formularza: brak', 'Form photo: none')`.
- `Ai.vue`: the button `✕` with `usunPojecie(i)` gets `:aria-label="T('Usuń pojęcie: ', 'Delete term: ') + g.pl"`.
- `Nagrania.vue`: the play button (`class="oest-rx-play"`) gets the label `T('Zatrzymaj nagranie', 'Stop recording playback')` when `gra === a.id`; otherwise it stays `T('Odtwórz nagranie', 'Play recording')`.
- Change only attributes that a screen reader reads. The look, the visible texts, the sizes, the colours, the layout and the logic stay exactly as they are. Nothing on the screen may jump.
- Do not write visual or layout tests. Do not change any existing test. Do not change any other file.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const r=n=>require('fs').readFileSync('moduly/szkielet/src/'+n+'.vue','utf8');const k=r('czesci/Klocek');if(!k.includes('function nazwaIkony')||!k.includes('Form photo: added')||!r('ekrany/Ai').includes('Delete term: ')||!r('ekrany/reactive/Nagrania').includes('Stop recording playback'))process.exit(1)"` exits 0.
