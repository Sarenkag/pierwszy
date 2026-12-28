# Task pop02 (Grzegorz 28/12/2026 "Masz moje tak ... co leży odłogiem, leci do kolejki"): show the previous answer and its date under each question, read-only

Needs pop01.

## Read (only these)
- kolejka/PROJECT-RULES.md
- moduly/raporty/poprzedni.js
- moduly/szkielet/src/ekrany/inspekcja/Checklista.vue

## Change / create
- `inspekcje/index.html`
- `inspekcje/i-checklista.js`
- `inspekcje/widoki.js`
- `moduly/szkielet/src/czesci/Pytanie.vue`

## Background
Grzegorz wants, under each question of every inspection, a read-only preview of the last answer given for that question and its date. Task pop01 created `moduly/raporty/poprzedni.js` with `OESTPoprzedni.ostatnie(lista, { kod, typ })`, which returns `{ <question key>: { stan, data: "dd/mm/yyyy", t } }` and never throws. `OESTRaporty.list()` (moduly/raporty/raporty.js, already loaded by inspekcje/index.html) is async and returns the phone archive records.
The inspection page scripts are classic scripts sharing one global scope. In `inspekcje/widoki.js`, `checksDane()` builds one row object `r` per question (fields i, stan, tekst, etykieta, sugestia, poprzednio, przyciski, ...). `cur.type.id` is the inspection type, `cur.code` is the device code, `cur.type.checks[i].key` is the question key. In `inspekcje/i-checklista.js`, `renderChecks()` mounts or refreshes the Vue checklist. `moduly/szkielet/src/czesci/Pytanie.vue` draws one question; it already shows `p.poprzednio` as a red line under the question name. Leave the existing `poprzednio` line and its logic exactly as they are.

## What to do
1. In inspekcje/index.html add `<script src="../moduly/raporty/poprzedni.js"></script>` on the line right after `<script src="../moduly/raporty/raporty.js"></script>`. Change nothing else in that file.
2. In inspekcje/i-checklista.js, just above `function renderChecks()`, add `var poprzednie = {}, poprzednieKlucz = "";` and a function `wczytajPoprzednie()` that:
   - builds `klucz = cur.type.id + "|" + (cur.code || "")`; if it equals `poprzednieKlucz`, returns without doing anything;
   - otherwise sets `poprzednieKlucz = klucz` and `poprzednie = {}`;
   - if `window.OESTPoprzedni` and `window.OESTRaporty` exist, calls `OESTRaporty.list()`; when it resolves and `poprzednieKlucz` still equals `klucz`, sets `poprzednie = OESTPoprzedni.ostatnie(lista, { kod: cur.code, typ: cur.type.id })` and calls `renderChecks()`; any error is caught and ignored.
   Add `if (cur.type) wczytajPoprzednie();` as the first line inside `renderChecks()`. Add a short Polish comment: previous answer under each question, read-only (zadanie pop02, Grzegorz 28/12/2026).
3. In inspekcje/widoki.js, inside `checksDane()`, add a field `ostatni` to each row object `r`: take `p = (typeof poprzednie === "object" && poprzednie && c.key) ? poprzednie[c.key] : null`; if `p` exists, find the button in `r.przyciski` whose `stan === p.stan` and use its `etykieta || tekst` as the label (if no button matches, use `p.stan`); then `ostatni = window.OESTT("Ostatnio: ", "Last: ") + label + " (" + p.data + ")"`; otherwise `ostatni = ""`. Set it after `r` is built (for example `r.ostatni = ...` right after the object literal). Do not change any other field.
4. In moduly/szkielet/src/czesci/Pytanie.vue, inside the same `ion-label`, right after the existing `<p v-if="p.poprzednio">...</p>` line, add `<p v-if="p.ostatni"><ion-text color="medium">{{ p.ostatni }}</ion-text></p>`. Add `ostatni` to the `p: { ... }` field list in the top comment. Use only Ionic elements, no style attributes, no new classes, no new imports unless `IonText` is not yet imported (if it is missing, import it from '@ionic/vue' like the others).
5. Do not add buttons or any way to edit the previous answer; it is a preview only. Change no other files. Finish with a one-line summary of what was changed.

## Done when
- `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` passes.
- `node -e "const s=require('fs').readFileSync('inspekcje/index.html','utf8');const a=s.indexOf('../moduly/raporty/raporty.js'),b=s.indexOf('../moduly/raporty/poprzedni.js');if(a<0||b<a)throw 'script order'"` prints nothing.
- `node -e "const fs=require('fs');if(!/wczytajPoprzednie\(\)/.test(fs.readFileSync('inspekcje/i-checklista.js','utf8')))throw 'no loader';if(!/ostatni/.test(fs.readFileSync('inspekcje/widoki.js','utf8')))throw 'no row field';if(!/p\.ostatni/.test(fs.readFileSync('moduly/szkielet/src/czesci/Pytanie.vue','utf8')))throw 'no view line'"` prints nothing.
