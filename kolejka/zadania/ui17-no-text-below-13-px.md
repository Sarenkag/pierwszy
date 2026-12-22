# Task ui17 (Grzegorz 22/12/2026 "tak" to picture por-tekst.png): no text smaller than 13 px

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`

## Change / create
- `moduly/szkielet/src/szkielet.css`

## What to do
- Day names and the counter under a day in the day strip (`ion-button.oest-dzien small`, `ion-button.oest-dzien ion-badge`, .72rem), calendar day names (`.oest-kal > small`, .75rem), photo tile captions and the Drive mark (`ion-card.oest-zdjecie small`, `.oest-chmura`, .7rem) and the recipient address (`ion-item.oest-adresat small`, 11.67px) are 11-12 px.
- Add one shared variable next to the other sizes, `--oest-tekst-min: 13px`, and make every font size in szkielet.css that is below 13 px use it. Check every `font-size` in the file, not only the ones above.
- Day tiles, photo tiles and calendar cells keep their width and height; a caption that does not fit ends with "…" as today.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
