# Task dys08 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 8 of 10): the "BOT STOP" file of a Reactive job goes to "OEST App/Reactive"

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `app/www/reactive-vantify.js`
- `inspekcje/i-kolejka.js`
- `tools/bot-vantify/bot.js`

## Change / create
- `app/www/reactive-vantify.js`
- `inspekcje/i-kolejka.js`

## Background
When the person turns the closing bot off for a job, the app writes a small file `BOT STOP <number>.txt` to Drive. The bot in `tools/bot-vantify/bot.js` finds this file by its name anywhere on Drive, so the new place does not change how the bot works. The bot file is only for reading here.

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `app/www/reactive-vantify.js`, function `botZnacznik`: replace `(await G.ensureFolder('OEST Raporty', '')).id` with `await w.OESTDysk.folder(G, 'reactive')`. The search, the upload, the removal of the file and the returned true or false stay exactly the same. The name of the file stays the same. Update the comment above `STOP` that names the old folder to the new path `Smart Managed Solutions / OEST App / Reactive`.
- `inspekcje/i-kolejka.js`: only the comment above `reportFolder` that names the old folder gets the new path `Smart Managed Solutions / OEST App / Inspekcje / building / type`. No code change.
- Do not edit anything in `app/www/inspekcje`: the build makes that copy.
- Do not change any other file or any test.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const f=require('fs');if(/OEST Raporty/.test(f.readFileSync('app/www/reactive-vantify.js','utf8')+f.readFileSync('inspekcje/i-kolejka.js','utf8')))process.exit(1)"` exits 0.
