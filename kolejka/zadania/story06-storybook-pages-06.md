# Task story06 (Grzegorz 15/12/2026: every shared part gets its Storybook page before the Storybook test comes back): Storybook pages for PasekWysylki, PrzegladZdjec, PrzelacznikJezyka, PrzelacznikMiesiaca

## Read (only these)
- `moduly/szkielet/src/czesci/PasekWysylki.vue`
- `moduly/szkielet/src/czesci/PrzegladZdjec.vue`
- `moduly/szkielet/src/czesci/PrzelacznikJezyka.vue`
- `moduly/szkielet/src/czesci/PrzelacznikMiesiaca.vue`
- `moduly/szkielet/src/czesci/Lampka.stories.js`
- `moduly/szkielet/src/czesci/Okno.stories.js`

## Change / create
- `moduly/szkielet/src/czesci/PasekWysylki.stories.js` (NEW)
- `moduly/szkielet/src/czesci/PrzegladZdjec.stories.js` (NEW)
- `moduly/szkielet/src/czesci/PrzelacznikJezyka.stories.js` (NEW)
- `moduly/szkielet/src/czesci/PrzelacznikMiesiaca.stories.js` (NEW)

## What to do
- Use `moduly/szkielet/src/czesci/Lampka.stories.js` and `moduly/szkielet/src/czesci/Okno.stories.js` as the pattern: same first comment line, same import style, same export default shape.
- Every page file must: import the part with exactly `import <Name> from './<Name>.vue';`, have `export default {` with `title: 'Części/<Name>'` and `component: <Name>`, and export at least one named story with `args` that match the props declared in the part.
- Example data in the stories is sample data, not app text: end every line that holds Polish or English sample text with the comment `// i18n-ok: dane przykładowe Storybooka, nie tekst apki`, as the pattern files do.
- Read the props, emits and slots of each part in its .vue file and give each story values of the right type. Do not invent props the part does not declare.
- Create `moduly/szkielet/src/czesci/PasekWysylki.stories.js` for the part `moduly/szkielet/src/czesci/PasekWysylki.vue`: one story with typical values for every declared prop, plus one more story for each visible state the part switches on (for example an empty or loading state, when the part has one).
- Create `moduly/szkielet/src/czesci/PrzegladZdjec.stories.js` for the part `moduly/szkielet/src/czesci/PrzegladZdjec.vue`: one story with typical values for every declared prop, plus one more story for each visible state the part switches on (for example an empty or loading state, when the part has one).
- Create `moduly/szkielet/src/czesci/PrzelacznikJezyka.stories.js` for the part `moduly/szkielet/src/czesci/PrzelacznikJezyka.vue`: one story with typical values for every declared prop, plus one more story for each visible state the part switches on (for example an empty or loading state, when the part has one).
- Create `moduly/szkielet/src/czesci/PrzelacznikMiesiaca.stories.js` for the part `moduly/szkielet/src/czesci/PrzelacznikMiesiaca.vue`: one story with typical values for every declared prop, plus one more story for each visible state the part switches on (for example an empty or loading state, when the part has one).
- Change no other file. The .vue parts stay exactly as they are.

## Done when
- Every file listed under Change exists and imports its own .vue part.
- Run before finishing: `npm --prefix app test` (all app tests pass).
