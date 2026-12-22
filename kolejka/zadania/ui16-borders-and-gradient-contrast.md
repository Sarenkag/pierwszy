# Task ui16 (Grzegorz 22/12/2026 "tak" to picture por-tekst.png): visible borders and readable white text on the gradient

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/theme.css`
- `app/www/home.css`
- `moduly/szkielet/src/szkielet.css`
- `moduly/kafelek/kafelek.js`
- `moduly/znacznik/znacznik.js`

## Change / create
- `app/www/theme.css`
- `app/www/home.css`
- `moduly/szkielet/src/szkielet.css`
- `moduly/kafelek/kafelek.js`
- `moduly/znacznik/znacznik.js`

## What to do
- Borders: `--line` in theme.css is `rgba(255,255,255,.12)`, about 1.4:1 against the dark background, so frames of cards, chips and fields almost disappear. Set it to `rgba(255,255,255,.35)` (about 3:1). In szkielet.css, frames written as `rgba(255, 255, 255, .12)` or `.18` for the same kind of element (cards, chips, fields, window frames) use `var(--line)` instead.
- Gradient: `--grad` is `linear-gradient(90deg,#5b7cff,#a35bff)`; white text on it is only 3.6-3.8:1. Set it to `linear-gradient(90deg,#4a63e0,#8340e0)` (white text 5.1-5.6:1). Every place that writes the old gradient colours by hand (`#5b7cff`, `#a35bff` in home.css, szkielet.css, kafelek.js, znacznik.js) uses `var(--grad)` instead, so the gradient lives in one place. Keep `--accent` and the status colours as they are.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- `grep -rn "5b7cff" app/www/home.css moduly/szkielet/src/szkielet.css moduly/kafelek moduly/znacznik` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
