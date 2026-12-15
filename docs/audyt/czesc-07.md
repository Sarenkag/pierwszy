# Audit part 7 of 12

Files read in this part:

- `inspekcje/i-kolejka.js`
- `inspekcje/i-raport.js`
- `inspekcje/i-rdzen.js`
- `inspekcje/i-serwer.js`
- `inspekcje/i-start.js`
- `inspekcje/i-szkic.js`
- `inspekcje/i-ustawienia.js`
- `inspekcje/i-widoki.js`
- `inspekcje/i-word.js`
- `inspekcje/i-zapis-zdjec.js`
- `inspekcje/i-zbiorcze.js`
- `inspekcje/i-zdjecia.js`
- `inspekcje/index.html`
- `inspekcje/insp.css`
- `inspekcje/kartka.js`
- `inspekcje/kolejka-widok.js`
- `inspekcje/manifest.webmanifest`
- `inspekcje/przywroc.js`
- `inspekcje/pytania.js`
- `inspekcje/rodzaje.js`
- `inspekcje/tytul-etap.js`
- `inspekcje/vantify-klocek.js`
- `inspekcje/widoki.js`
- `moduly/aparat/README.md`
- `moduly/aparat/aparat.js`
- `moduly/bledy/bledy.js`
- `moduly/checkbox/README.md`
- `moduly/checkbox/checkbox.js`

## Findings

- **HIGH** — `inspekcje/i-zdjecia.js`, `addFiles` (line 9 vs line 32) and `akcjaZdjecia` "edytuj" (line 56 vs line 65): `pendingPh` is incremented before saving/editing a photo but is decremented only inside `if (tok === formSeq)`. If the user switches to another device/inspection (or the form changes) while a photo is being saved or edited, `pendingPh` stays > 0 forever, and `updateFormHint0` / `recUpdate` keep Send and Update disabled with "wait until photos load" until the page is reloaded. Fix: always decrement `pendingPh` when the operation finishes (e.g. in a `finally` that runs regardless of `tok`, clamped at 0).

- **MEDIUM** — `inspekcje/i-serwer.js`, `api` (lines 14–21) together with `inspekcje/i-rdzen.js` (lines 58–63, settings): the shared script key `cfg.key` is POSTed in the request body to whatever URL is stored in `cfg.api`, with no check that the address is HTTPS or the expected origin; a typo, an `http://` address or a crafted `#api=…&key=…` link sends the key to an arbitrary endpoint. Fix: validate the script URL (https / allow-listed origin) when it is saved and before sending the key.

- **MEDIUM** — `inspekcje/index.html` (lines 49–50, 109): `pizzip`, `docxtemplater` and `pdf-lib` are loaded from the jsDelivr CDN with no local fallback and no `integrity` attribute, although the app is meant to work offline and build Word/PDF reports. If the CDN is unreachable or blocked, report building and page init break with no recovery path. Fix: vendor the three scripts locally (or add SRI plus a local fallback) instead of relying on the CDN at runtime.

- **MEDIUM** — `inspekcje/kolejka-widok.js`, `akcja` "potwierdz" (lines 40–44): `markSent(sit, null)` updates the in-memory queue and PPM stage before `qPut(sit)` persists the change, and the `qPut` promise has no `catch`. If persistence fails, the UI and PPM say "sent" while the database still holds the item queued, so a reload can send the same report again. Fix: persist first (`qPut`), then call `markSent`, and roll back the in-memory state on failure.

- **MEDIUM** — `inspekcje/i-serwer.js`, `renderModel` (lines 55–58): `OESTModel.ready().then(...)` has no `catch`, so a rejection from the model store is an unhandled promise rejection and the "Write in English" button state is never reset. Fix: add a `.catch` that hides `mdRun` and surfaces the error via `gErr`.

- **LOW** — `inspekcje/i-szkic.js`, `restoreDraft` (line 109): the fragment `" zdj."` is concatenated outside `OESTT`, so the English UI shows "Saved inspection loaded (3 zdj.)." with a Polish abbreviation. Fix: include the whole sentence (with the count placeholder) in the `OESTT` strings.

- **LOW** — `inspekcje/i-serwer.js`, translate handler (line 43): `nt ? OESTT("Tłumaczę…", "Translating…") : OESTT("Tłumaczę…", "Translating…")` has two identical branches — dead code. Fix: call `OESTT` once.

- **LOW** — `inspekcje/i-word.js` (line 10): the `storage` listener checks `e.key === "oest.settings"`, but the language key owned by `moduly/bledy` is `oest.lang`, so this listener never fires for a language change in another tab (and `bledy.naZmianeJezyka` already handles `oest.lang`). Fix: listen for `"oest.lang"` or remove the dead listener.

- **LOW** — `inspekcje/i-kolejka.js`, `renderPreview` flush branch (line 40): `t.name.replace(new RegExp(ff.etykieta), "")` builds a regex from configuration without escaping, so a label containing regex metacharacters throws or strips the wrong text. Fix: escape the label or use `split`/`join` instead of `RegExp`.

## Summary

Part 7 (the inspection page core and the aparat/bledy/checkbox modules) is dense but mostly consistent: single-owner modules, explicit storage owners and careful "don't fake success" handling. The main defect is the `pendingPh` counter leak in the photo paths, which can permanently block Send/Update after switching forms mid-save. Next in importance: the script key is sent to any configured endpoint without scheme/origin validation, and the report pipeline depends on CDN scripts with no offline fallback. Remaining items are small i18n, dead-code and persistence-ordering issues.