# Task prz03 (Grzegorz 19/12/2026: "dla qwena do kolejki"; code review 07/12/2026, report 3 point 1): give the inspection fields a name for the screen reader

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/inspekcja/Formularz.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Lista.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Start.vue`

## Change / create
- `moduly/szkielet/src/ekrany/inspekcja/Formularz.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Lista.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Start.vue`

## Background
These fields have a visible `ion-label` with `for="..."`, but `for` does not work on `ion-input` and `ion-textarea`, so a screen reader (TalkBack) says only "edit box". The file `Formularz.vue` already solves this for the field `ov`: the label has `id="l-ov"` and the field has `aria-labelledby="l-ov"`. Use the same way. Ionic passes `aria-labelledby` to the inner field, and the label text changes with the language by itself.

## What to do
- For each field below add `id="l-<field id>"` to its existing `ion-label` and `aria-labelledby="l-<field id>"` to the field. Keep the `for` attribute, the `data-en` attribute and the text of the label.
  - `Formularz.vue`: `podpis`, `komentarz`, `mdOut`.
  - `Lista.vue`: `customCode`.
  - `Start.vue`: `s-email`, `s-folder`, `s-pattern`, `s-site`, `s-insp`.
- In `Lista.vue` the field `search` has no label. Add `aria-label="Szukaj kodu" data-en-aria-label="Search code"` to it, the same way `customLoc` in this file has its name.
- Each new id must be used once in these three files.
- Change only attributes that a screen reader reads. The look, the visible texts, the sizes, the colours, the layout and the logic stay exactly as they are. Nothing on the screen may jump.
- Do not write visual or layout tests. Do not change any existing test. Do not change any other file.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const f=require('fs'),d='moduly/szkielet/src/ekrany/inspekcja/',r=n=>f.readFileSync(d+n,'utf8');for(const [n,a] of [['Formularz.vue',['podpis','komentarz','mdOut']],['Lista.vue',['customCode']],['Start.vue',['s-email','s-folder','s-pattern','s-site','s-insp']]])for(const i of a){const s=r(n);if(s.split(' id=\"l-'+i+'\"').length!==2||!s.includes('aria-labelledby=\"l-'+i+'\"'))process.exit(1)}if(!r('Lista.vue').includes('data-en-aria-label=\"Search code\"'))process.exit(1)"` exits 0.
