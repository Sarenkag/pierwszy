# Task wyj01 (Grzegorz 17/12/2026 01:34, night batch approved; coordinator list point 3): remove 41 unused class exceptions and their dead styles

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/wyjatki-ionic.json`
- `moduly/szkielet/src/szkielet.css`

## Change / create
- `quality/wyjatki-ionic.json`
- `moduly/szkielet/src/szkielet.css`

## What to do
- These 41 class names appear in entry number 7 of `"wyjatki"` in `quality/wyjatki-ionic.json` (the entry whose "zgoda" is `cmsg_01XEAk2s9PJV8mCFfCy1yHHTFMSn9553K3t71DGQ2tRCDD`), but no `.js`, `.vue` or `.html` file in `app/www`, `moduly` or `inspekcje` uses them: oest-pole, oest-check, oest-lista, oest-pod, oest-szukaj, oest-rx, oest-rx-body, oest-rx-top, oest-rx-lista, oest-rx-sub, oest-rx-h, oest-rx-sciezka, oest-rx-panel, oest-rx-kr-i, oest-rx-opt, oest-rx-info-t, oest-rx-tekst, oest-rx-notes, oest-rx-ntn, oest-rx-stopka, oest-rx-row, oest-rx-vt-row, oest-rx-vt-upd, oest-rx-pelny, oest-rx-chipy, oest-rx-label, oest-rx-name, oest-rx-f, oest-rx-2, oest-rx-fx, oest-rx-g, oest-rx-pics, oest-rx-info, oest-rx-fr, oest-rx-fr-w, oest-rx-k, oest-rx-v, oest-rx-ntc, oest-rx-ar, oest-rx-phb, oest-rx-phb-w.
- A name matches only as a whole class name: `oest-pod` does not match `oest-podglad`, and `oest-rx` does not match `oest-rx-voice`.
- `quality/wyjatki-ionic.json`: in that entry, delete each `"klasa:<name>"` item for the 41 names, and each `"css:..."` item whose selector contains one of the 41 names as a class (such a selector can never match). Keep every other item, the "powod", the "zgoda" and every other entry exactly as they are.
- `moduly/szkielet/src/szkielet.css`: delete the same selectors. In a rule with several selectors separated by commas, delete only the dead selectors; delete the whole rule only when all its selectors are dead. Keep every other rule, comment and value exactly as it is.
- Do not change any other file, test or check.
- At the end write one line: how many items you deleted from the JSON and how many selectors from the CSS.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const s=JSON.stringify(require('./quality/wyjatki-ionic.json'));if(/klasa:oest-rx-phb-w\"|klasa:oest-szukaj\"/.test(s))process.exit(1)"` exits 0.
