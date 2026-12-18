# Task ui01 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): toolbar buttons 44 px

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`

## Change / create
- `moduly/szkielet/src/szkielet.css`

## What to do
- Finding 1 of `docs/audyt/UI-POLISH.md`: the toolbar icon buttons (`.oest-ikona.in-buttons`, near szkielet.css line 276, e.g. language and notifications) are 34x34 px, below the 44x44 pt touch minimum, on every screen.
- The PL|EN switch (`.oest-jezyk` and its buttons, near szkielet.css line 283) is 26 px tall inside a 32 px bar, also below 44 pt.
- Raise the tap area of the toolbar icon buttons to 44x44 px and the PL|EN bar and its buttons to 44 px tall. Keep the icon and letter sizes as they are: only the tap area grows (padding or min-height), so the toolbar keeps its look.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
