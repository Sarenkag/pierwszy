# Task klu01 (Grzegorz 28/12/2026 "Masz moje tak ... co leży odłogiem, leci do kolejki"): open the existing Keys screen from the home tile

## Read (only these)
- kolejka/PROJECT-RULES.md
- app/www/home.js
- moduly/ekrany/ekrany.json

## Change / create
- app/www/home.js
- moduly/ekrany/ekrany.json

## Background
The Keys module is already written (app/www/keys.js, keys-core.js, keys-store.js, the native plugin) and moduly/ekrany/ekrany.json already has its screens ("keys", "keys/new", "keys/find", "keys/detail/:id", "keys/edit/:id", box "v-keys"). But the home tile "Klucze" still goes to the placeholder screen "soon/keys" (box "v-soon"), so nobody can reach the module. Grzegorz wants existing code connected, not rewritten. Only the tile route changes.

## What to do
1. app/www/home.js, list `KAFELKI`: in the entry with `id: "keys"` change `trasa: "soon/keys"` to `trasa: "keys"`. Change nothing else in that entry or in the file. Add a one-line Polish comment above the entry: `// Klucze: kafelek otwiera gotowy moduł zamiast „wkrótce” (Grzegorz 28/12/2026)`.
2. moduly/ekrany/ekrany.json: remove only the line with `"id": "soon/keys"`, because nothing leads there any more. Keep valid JSON (check the commas around the removed line). Do not touch any other entry, including the other "soon/..." entries.
3. Do not edit app/www/keys.js, keys-core.js, keys-store.js or any copy under app/www/moduly (copy-web makes that copy).
4. Change no other files. Finish with a one-line summary of what was changed.

## Done when
- `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` passes.
- `node -e "const f=require('fs').readFileSync('app/www/home.js','utf8');if(f.includes('soon/keys'))throw 'tile';if(!/id: \"keys\", trasa: \"keys\"/.test(f))throw 'route'"` prints nothing.
- `node -e "const j=JSON.parse(require('fs').readFileSync('moduly/ekrany/ekrany.json','utf8'));const s=JSON.stringify(j);if(s.includes('soon/keys'))throw 'soon';if(!s.includes('\"id\":\"keys\"'))throw 'keys'"` prints nothing.
