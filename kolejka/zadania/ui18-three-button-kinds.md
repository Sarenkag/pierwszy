# Task ui18 (Grzegorz 22/12/2026 15:21 "Tak" to picture por-przyciski.png): three kinds of buttons in the whole app, defined in one place

Needs ui13, ui15, ui16.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`
- `app/www/theme.css`
- `quality/wyjatki-ionic.json`

## Change / create
- `moduly/szkielet/src/szkielet.css`
- `quality/wyjatki-ionic.json`

## What to do
- Today szkielet.css has about 15 own button looks (`oest-okno-b`, `oest-nt-b`, `oest-ntp-b`, `oest-ntp-i`, `oest-rec-b`, `oest-podglad-b`, `oest-ed-b`, `oest-ocr-b`, `oest-duzy`, `oest-szary`, `.oest-sbar-m ion-button`, `.oest-karta-przyciski ion-button`, `.oest-ekran ion-button.button-solid / .button-outline`, `oest-rx-*`, the plain Ionic default). They differ in height (36-56 px), corner radius (8-14 px), frame and upper-case or normal letters, for buttons that do the same job. Grzegorz approved three kinds for the whole app:
  1. **Main** (`ion-button` with no fill or `fill="solid"`): `var(--grad)` background, white text, 48 px high, radius 14 px, normal letters (no upper case, no letter spacing), 15 px weight 600, the existing glow shadow; destructive main (`color="danger"` or the existing `data-zle`) = the red gradient already in the file.
  2. **Second** (`fill="outline"` and `fill="clear"` text buttons): dark `#222746` background, 1 px `var(--line)` frame, white text, 48 px, radius 14 px, same letters, no shadow.
  3. **Icon** (icon-only square buttons: `data-ui~=kwadrat`, the toolbar `oest-ikona`, `data-ui~=kafel-zdjecia`): 44x44 px minimum (the photo tile keeps its own width and height), radius 12 px, dark background, 1 px `var(--line)` frame.
- Write the three base rules with exactly these selectors (the gate compares the selector text after joining white space; keep them word for word):
  1. Main: `ion-button:where(:not([fill=outline])):where(:not([fill=clear])):where(:not(.in-buttons))`
  2. Second: `ion-button:where([fill=outline], [fill=clear])`
  3. Icon: `ion-button:where([data-ui~=kwadrat]), ion-toolbar ion-buttons ion-button.oest-ikona:where(.in-buttons), ion-button:where([data-ui~=kafel-zdjecia])`
  The destructive main rule (`color="danger"` / `data-zle`) sets only `--` variables, so it needs no exception.
- In `quality/wyjatki-ionic.json` add ONE new object at the end of the `wyjatki` array (keep every existing entry and keep the file valid JSON): `co` = the list of the three strings `css:` + each selector above, exactly as written in szkielet.css; `powod` = `Trzy rodzaje przycisków w całej apce (główny, drugi, ikonowy), zdefiniowane w jednym miejscu w szkielet.css (Grzegorz 22/12/2026).`; `zgoda` = `cmsg_01XEAk2s9PJV8mCFfCy1yHHT7b1iU2jbFih8xP6SfZzmVv`.
- In szkielet.css define the values of the three kinds ONCE as variables next to the other shared sizes (for example `--oest-przycisk-wys`, `--oest-przycisk-promien`, `--oest-przycisk-drugi-tlo`, `--oest-ikona-przycisk-bok`) and write three base rules that every `ion-button` in the app follows. The existing global gradient rule near the top of the file becomes rule 1.
- From every own button class listed above remove the lines that repeat or contradict the three kinds (height, radius, background, frame, letters, font). Keep in a class only what is truly its own: width, flex, margin, padding of its row, or a size the person decided on (record button 52 px and photo preview 56 px stay only if the comment next to them names Grzegorz's decision; otherwise they become 48 px). A class left empty is deleted together with its comment.
- Do NOT change these, they are not buttons of the three kinds: the ✓ ✗ – answer toggles (`ion-buttons[data-ui~=odpowiedzi]`), the day tiles (`oest-dzien`, `oest-cd`), the language switch (`.oest-jezyk`), the photo editor colour circles and line widths (`oest-ed-c`, `data-w`, `oest-ed-t`), the status pill (`data-ui~=status`), filter chips, `oest-link`.
- On a 320 px wide screen buttons that stand side by side keep fitting in their row (`.oest-rowne` rule stays).
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement (the window opening from ui13 stays as it is). Nothing on the screen may jump or shake; the change is only the new resting look.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- No own button class in szkielet.css sets its own `--border-radius`, `height` or `text-transform` outside the three base rules and the exceptions named above.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
