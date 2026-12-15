# Audit part 10 of 12

Files read in this part:

- moduly/szkielet/src/ekrany/inspekcja/Start.vue
- moduly/szkielet/src/ekrany/inspekcja/Wysylka.vue
- moduly/szkielet/src/ekrany/plan-tb/NowaKropka.vue
- moduly/szkielet/src/ekrany/pytania/Baza.vue
- moduly/szkielet/src/ekrany/pytania/Edytor.vue
- moduly/szkielet/src/ekrany/pytania/Inspekcje.vue
- moduly/szkielet/src/ekrany/pytania/Pola.vue
- moduly/szkielet/src/ekrany/reactive/Chipy.vue
- moduly/szkielet/src/ekrany/reactive/DodajPozycje.vue
- moduly/szkielet/src/ekrany/reactive/KartaUrzadzenia.vue
- moduly/szkielet/src/ekrany/reactive/Nagrania.vue
- moduly/szkielet/src/ekrany/reactive/Pole.vue
- moduly/szkielet/src/ekrany/reactive/PrzyciskiListy.vue
- moduly/szkielet/src/ekrany/reactive/Wiecej.vue
- moduly/szkielet/src/ekrany/reactive/ZakladkaNotatki.vue
- moduly/szkielet/src/ekrany/reactive/ZakladkaZamkniecie.vue
- moduly/szkielet/src/ekrany/reactive/ZakladkaZdjecia.vue
- moduly/szkielet/src/ekrany/reactive/ZakladkaZlecenie.vue
- moduly/szkielet/src/ekrany/reactive/Zdjecia.vue
- moduly/szkielet/src/ekrany/reactive/Zdjecie.vue
- moduly/szkielet/src/ekrany/reactive/ikony.js
- moduly/szkielet/src/ionic.js
- moduly/szkielet/src/main.js
- moduly/szkielet/src/szkielet.css
- moduly/wiedza/README.md
- moduly/wiedza/wiedza.js
- moduly/word-pdf/README.md
- moduly/word-pdf/word-pdf.js
- moduly/word/README.md
- moduly/word/word.js
- moduly/wyglad/README.md
- moduly/wyglad/wyglad.css
- moduly/wyglad/wyglad.js
- moduly/wysylka/README.md
- moduly/wysylka/wysylka.js

## Findings

- MEDIUM — moduly/wiedza/wiedza.js:355-358 (`importJSON`): `JSON.parse(json)` on line 357 runs outside any try/catch and outside the promise chain, so malformed JSON throws synchronously, while the size check on line 356 returns `Promise.reject(blad(...))` and every other method in the API (`czytaj`/`zmien`-based) is promise-returning; README.md:20 advertises `await W.importJSON(json)`. A caller using `.catch()` without try/catch gets an unhandled exception instead of a rejected promise. Fix: wrap the parse in try/catch and return `Promise.reject(blad('WIEDZA_IMPORT_FORMAT'))`.
- MEDIUM — moduly/word-pdf/word-pdf.js:16-20 vs moduly/word-pdf/README.md:12: `b64`/`zB64` call `root.OESTNarzedzia.bytesToB64/b64ToBytes` unguarded and `dostepny()` (lines 12-14) only checks the Capacitor plugin, yet the README states "Brak zależności od OEST"; with the plugin present but narzedzia not loaded, `zWorda` throws a synchronous TypeError from `b64(docxBytes)` (line 20) instead of returning the documented `Promise<Uint8Array | null>` (README:5-6). Fix: include `root.OESTNarzedzia` in the `dostepny()` guard (or add a local base64 fallback) and correct the README.
- LOW — moduly/wysylka/wysylka.js:16: `root.OESTNarzedzia.baza(...)` is called unguarded at script load; if wysylka.js executes before narzedzia, the whole IIFE throws and `OESTSender` is never defined (word.js:21 guards the same dependency with `node &&`). Fix: guard the call or document and enforce the script load order.
- LOW — moduly/word/word.js:27 and moduly/wiedza/wiedza.js:260: `(root.OESTNarzedzia || require("../narzedzia/narzedzia.js"))` — `require` does not exist in the browser, so when narzedzia is missing these lines die with a ReferenceError at load time; the Node fallback is unreachable in the WebView. Fix: fail with a clear error message (or drop the fallback in browser-loaded modules).
- LOW — moduly/word/word.js:274,277 (`info`): the header/footer/logo regexes require `Type` to appear before `Target` inside each `<Relationship>` tag; XML attribute order is not semantic, so a template emitting `Target` first silently yields no header text, footer text or logo (no error, the report just loses them). Fix: match the two attributes independently instead of one ordered regex.
- LOW — moduly/wysylka/README.md:7 vs moduly/wysylka/wysylka.js:9: the README documents `OESTSender.init({ onChange, onIdle, onQueue, onShare })`, but `onShare` is never read or called anywhere in wysylka.js (only onChange:106, onIdle:227, onQueue:244 are used). Fix: remove `onShare` from the README (or implement it).
- LOW — moduly/wysylka/README.md:27-28: Polish diacritics are corrupted (mojibake): "s?" (są), "bie??cy" (bieżący), "dost?pno??" (dostępność), "adapter?w wysy?ka" (adapterów wysyłka). Fix: restore the UTF-8 text.
- LOW — moduly/szkielet/src/main.js:99-102 (`pytaj`): with `tylkoOk: true` the promise always resolves `true` regardless of how the alert was dismissed — backdrop tap (role undefined) and Android Back (dismissed with 'cancel' via line 99) both count as "confirmed", contradicting the comment on line 92 ("stuknięcie obok i Wstecz = Anuluj") and the `Promise<true|false>` contract on line 93; current callers (MojeRaporty.vue:48, Pytanie.vue:65) ignore the result, but a future caller branching on it would read a dismissal as acknowledgement. Fix: `return o.tylkoOk ? r === 'confirm' : ...`.
- LOW — moduly/szkielet/src/main.js:189-211 (`up`/`wyjscie`): `up()` returns `undefined` (lines 194, 195 and via `wyjscie()` on line 198), `false` (line 197) or `true` (line 200), and `go('up')` (line 188) propagates that mix; callers today ignore the return value, but the inconsistent contract is a trap for the next one. Fix: make every path return a boolean (`wyjscie()` reports whether it started the exit question).
- LOW — moduly/szkielet/src/ekrany/reactive/Zdjecia.vue:29-30: inconsistent guards — `window.OESTZdjecia?.maxPx?.()` is optional-chained, but `prepare: b => window.OESTZdjecia.prepare(b, 'ogolne')` (line 29) and `window.OESTOkna.toast(...)` (line 30, inside the `blad` error handler) are unguarded, so a missing global makes the error path itself throw. Fix: guard consistently (or drop the `?.` and rely on the module contract).
- LOW — moduly/szkielet/src/ekrany/reactive/Chipy.vue:2,4,12: the header comment documents `opcje: [{ id, nazwa, on }]`, but line 12 reads an undocumented per-option route override `o.rx`; the template also calls `window.OESTT(...)` unguarded (line 4) while sibling components receive `T` as a prop. Fix: document the `rx` field in the comment and pass `T` like the rest of the reactive screens.
- LOW — dead code: moduly/szkielet/src/ekrany/inspekcja/Start.vue:41,43,44 (IonCard, IonTitle, WyborInspekcji imported but unused in the template), moduly/szkielet/src/ekrany/pytania/Baza.vue:121 (arrowUp, arrowDown imported but unused — only Inspekcje.vue uses them), moduly/szkielet/src/ekrany/reactive/Zdjecie.vue:7 (`T` prop declared but never used and never passed — Zdjecia.vue:31 passes only url/alt). Dead code misleads readers about what these components render. Fix: delete the unused imports and prop.
- LOW — moduly/szkielet/src/szkielet.css:423: the comment says "jak main: 48 px od ostatniego panelu do paska wysyłki" but the rule sets `padding-bottom: 34px`; the comment and the value disagree, so the next reader cannot tell which is intended. Fix: correct the comment to 34 px (or the value, if 48 px was the intent).
- LOW — moduly/wiedza/wiedza.js:361 (`csv`): exported free-text fields (nazwa, notatka via `arkusz`) get no formula-injection guard, so a value starting with `=`, `+`, `-` or `@` becomes a live formula when the CSV is opened in Excel/Sheets — and the module's stated purpose is the shared "OEST – Rejestr budynku" spreadsheet (README:21). Fix: prefix dangerous cells with `'` or quote them.
- LOW — moduly/wyglad/README.md:8: "Ruch: wejście ekranu (do przodu z prawej, Wstecz z lewej)" describes a horizontal slide as the screen-entry animation, but the default is `--ruch-ekran-efekt:wyPoswiataIn` (scale + brighten, wyglad.css:44) and the left/right slide exists only in the non-default `wjazd` variant (the README's own table, line 32, says "przesuniecie (tylko wariant wjazdu)"). Fix: reword line 8 to describe Poświata as the default entry animation.

## Summary

This part covers the inspection/question/reactive screen shells plus the wiedza, word, word-pdf, wyglad and wysylka modules; the screen shells are mostly thin presentation wrappers and the module code (wysylka queue/retry, word photo mapping, wyglad animation table) holds up well — no HIGH findings.
The recurring weakness is contract drift: documented APIs that the code does not match (word-pdf "no OEST dependency", wysylka `onShare`, Chipy `rx`, wyglad README line 8) and unguarded `window.OEST*`/`root.OESTNarzedzia` access whose guards are applied inconsistently.
Three most important problems:
1. wiedza.js:357 `importJSON` throws synchronously on malformed JSON in an otherwise promise-based API (MEDIUM).
2. word-pdf.js depends on `OESTNarzedzia` while its README denies any OEST dependency, and `zWorda` can throw synchronously on Android (MEDIUM).
3. main.js `pytaj`/`up` return values do not match their documented contracts, inviting misreads by future callers (LOW, two bullets).