# Task dys10 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 10 of 10): the documents describe the new Drive folders

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `docs/ARCHITECTURE.md`
- `docs/PRODUCT.md`
- `docs/DESIGN-SYSTEM.md`

## Change / create
- `docs/ARCHITECTURE.md`
- `docs/PRODUCT.md`
- `docs/DESIGN-SYSTEM.md`

## Background
The app now saves everything under one Drive path, owned by the module `OESTDysk`:
`Smart Managed Solutions / OEST App / Inspekcje`, `Reactive`, `Zdjęcia` and `Backup`. The old folders in the Drive root are moved by the app itself, once. The documents are in Polish, so the new sentences are in Polish too.

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `docs/ARCHITECTURE.md`: in the table of modules add one row for `moduly/dysk` (OESTDysk), directly above the row of `moduly/synchronizacja`: it is the only owner of the Drive paths and of the one-time move of the old folders (Grzegorz 20/12/2026). In the row of `moduly/synchronizacja` replace the old folder name with the path `Smart Managed Solutions / OEST App / Backup`.
- `docs/PRODUCT.md`:
  - PROD-027: replace the folder `OEST Raporty / budynek / rodzaj` with `Smart Managed Solutions / OEST App / Inspekcje / budynek / rodzaj` and say that Reactive reports go to `Smart Managed Solutions / OEST App / Reactive`. Keep the other rules of this point.
  - PROD-044: where it names the old reports folder, write the new Reactive folder.
  - At the end of PROD-027 add one sentence: reports and photos stay on Drive with no time limit and the app does not remove them by itself (Grzegorz 20/12/2026).
- `docs/DESIGN-SYSTEM.md`: in the language rules replace the sentence part that the Drive folder keeps the name `OEST Zdjęcia` with the new folder names, which are never translated.
- Change nothing else in these documents and no other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const f=require('fs');for(const p of ['ARCHITECTURE','PRODUCT','DESIGN-SYSTEM'])if(/OEST Raporty|OEST Zdj|OEST – dane/.test(f.readFileSync('docs/'+p+'.md','utf8')))process.exit(1)"` exits 0.
