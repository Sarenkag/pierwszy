# Audit part 8 of 12

Files read in this part:

- `moduly/ekrany/ekrany.json`
- `moduly/eksport-vantify/README.md`
- `moduly/eksport-vantify/eksport-vantify.js`
- `moduly/kafelek/README.md`
- `moduly/kafelek/kafelek.js`
- `moduly/klocek/README.md`
- `moduly/klocek/klocek.js`
- `moduly/konto/konto.js`
- `moduly/ladowanie/README.md`
- `moduly/ladowanie/ladowanie.js`
- `moduly/model/README.md`
- `moduly/model/model.js`
- `moduly/narzedzia/narzedzia.js`
- `moduly/notatki/README.md`
- `moduly/notatki/glos.js`
- `moduly/notatki/notatki.js`
- `moduly/nowosci/README.md`
- `moduly/nowosci/nowosci.js`
- `moduly/odczyt/README.md`
- `moduly/odczyt/odczyt.js`
- `moduly/podmien/README.md`
- `moduly/podmien/podmien.js`
- `moduly/pole-email/README.md`
- `moduly/pole-email/pole-email.js`
- `moduly/powrot/powrot.js`
- `moduly/przycisk/README.md`
- `moduly/przycisk/przycisk.js`
- `moduly/raporty/przegladarka.js`
- `moduly/raporty/raporty.js`
- `moduly/synchronizacja/README.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/szkielet/PRZEPIS.md`
- `moduly/szkielet/src/Rama.vue`
- `moduly/szkielet/src/czesci.js`
- `moduly/szkielet/src/czesci/Akcja.stories.js`
- `moduly/szkielet/src/czesci/AkcjeEkranu.stories.js`
- `moduly/szkielet/src/czesci/AkcjeEkranu.vue`
- `moduly/szkielet/src/czesci/Aparat.vue`
- `moduly/szkielet/src/czesci/AparatPunktu.vue`
- `moduly/szkielet/src/czesci/Awatar.vue`
- `moduly/szkielet/src/czesci/DodajZdjecie.vue`
- `moduly/szkielet/src/czesci/Dzwonek.vue`
- `moduly/szkielet/src/czesci/EdytorZdjec.vue`
- `moduly/szkielet/src/czesci/Filtr.stories.js`
- `moduly/szkielet/src/czesci/Filtr.vue`
- `moduly/szkielet/src/czesci/GornyPasek.stories.js`
- `moduly/szkielet/src/czesci/GornyPasek.vue`
- `moduly/szkielet/src/czesci/GrupaPytan.stories.js`
- `moduly/szkielet/src/czesci/GrupaPytan.vue`
- `moduly/szkielet/src/czesci/InfoInspekcji.stories.js`
- `moduly/szkielet/src/czesci/InfoInspekcji.vue`
- `moduly/szkielet/src/czesci/Kafel.stories.js`
- `moduly/szkielet/src/czesci/Kafel.vue`
- `moduly/szkielet/src/czesci/KafelZdjecia.vue`
- `moduly/szkielet/src/czesci/Kafelki.stories.js`

## Findings

- **MEDIUM** — `moduly/raporty/raporty.js`, `sync` (line 134) with `saveNow` (line 84): `save` accepts a report without a PDF (`pdf: rep.pdf || null`), but `sync` throws `REPORT_PDF` for such a record inside the upload loop; since the todo list is sorted oldest-first (line 129), one PDF-less report aborts every sync run and blocks all newer reports from ever reaching Drive, and the record can never become `complete`, so the phone-limit cleanup also keeps it forever (line 43, `zostaw`). Fix: skip PDF-less records in `sync` (or reject them in `save`, like `REPORT_DOCX` at line 74) so one bad record cannot stall the whole queue.

- **MEDIUM** — `moduly/synchronizacja/README.md` (lines 80–82) with `moduly/synchronizacja/synchronizacja.js` `scal`: the README states the merge core (`scal`, `roznice`, `rozloz`, `zloz`, `wygrywa`, `koduj`, `dekoduj`) has no automated test yet — only the safety fuses (`zaIle`, `dolicz`, `ponadLimit`) are covered; this merge decides which device wins an inspection record, so a regression in tie-breaking or tombstones would silently lose or duplicate data between phone and tablet. Fix: add unit tests for `scal`/`wygrywa` covering conflicting edits, equal timestamps and deletions (the functions are already exported for this).

- **MEDIUM** — `moduly/raporty/przegladarka.js`, `wynik` (line 114): "Wyślij" enqueues `pdf: r.pdf || new Uint8Array(0)`, so a report stored without a PDF goes into the mail queue with a 0-byte attachment and the user gets the "W kolejce" success message, while `raporty.js` line 134 treats the same state as an error — the recipient gets a broken PDF and the app fakes success (DATA-001). Fix: refuse to send with a clear message when `!r.pdf`, mirroring `REPORT_PDF`.

- **MEDIUM** — `moduly/notatki/notatki.js`, `draw` (line 361) and `akcja` (lines 410, 415): the main UI chains (`list(scope).then(resume).then(...)`, `remove(n).then(draw)`) have no `.catch`, so any IndexedDB failure becomes an unhandled promise rejection: the notes list silently stays stale and the user gets no feedback (QG-002). Fix: add a `.catch` that surfaces the error through the existing `warn`/`S.emit` path.

- **MEDIUM** — `moduly/nowosci/nowosci.js`, `load` (lines 77–81): for the jobs (`praca`) channel, line 78 rewrites a failed fetch (`l = null`) into `[]` before the per-channel cache restore at line 81 (`if (l === null) ...`) can run, so saved job items vanish from the list on a transient error — directly contradicting the comment at lines 80–81 ("kanał bez odpowiedzi: zostają jego ostatnio zapisane pozycje"). Fix: keep `null` intact until the line 81 check (e.g. `if (l) l = l.filter(...)`).

- **LOW** — `moduly/model/model.js`, `gb` (line 162, used at lines 168–169): with `bytes` missing from the plugin status, `(n / 1073741824).toFixed(2)` prints "NaN GB" in the AI settings panel. Fix: guard with `Number(n) || 0`.

- **LOW** — `moduly/model/model.js`, `system` (line 69): a long glossary silently truncates the whole system prompt at 7900 chars (`t.slice(0, 7900)`), which can cut an agent instruction or glossary entry mid-sentence with no marker, degrading model behaviour without any signal. Fix: drop whole glossary entries until it fits, or cut at a line boundary.

- **LOW** — `moduly/narzedzia/narzedzia.js`, `kb` (line 117): `kb(undefined)` fails the `n < 1024 * 1024` test and renders "NaN MB" wherever a size is missing. Fix: normalise with `n = Number(n) || 0`.

- **LOW** — `moduly/ladowanie/ladowanie.js`, `kroki` → `SPR.internet` (line 31): the internet check fails open — when `OESTNarzedzia` is missing the throw is skipped and a send proceeds unverified, while the neighbouring vantify check (line 32) fails closed. Fix: treat a missing `online()` as a failed check and throw, like the other branch.

- **LOW** — `moduly/notatki/glos.js`, `doStop` (line 8): `b64ToBytes(result.data)` runs without checking the plugin response, so a missing/undefined `data` makes `atob` throw and the finished recording is lost with a cryptic error. Fix: validate `result && result.data` and throw a clear audio error otherwise.

- **LOW** — `moduly/eksport-vantify/eksport-vantify.js`, `matcher` (lines 41–43): two cards whose names normalise identically collide in `by` (last wins), so the other card silently never receives its planned jobs. Fix: detect the duplicate (keep the first and report it) instead of overwriting.

- **LOW** — `moduly/raporty/raporty.js`, `saveNow` (line 78): the "late older save must not replace a newer version" guard compares `rep.at < old.at`, which is a NaN comparison when the two timestamps have different types (number vs ISO string), so the protection silently fails. Fix: normalise both sides to one type (e.g. `Date.parse`) before comparing.

- **LOW** — `moduly/odczyt/odczyt.js`, `tekst` (lines 21–27): unlike `read` (line 29), `tekst` calls the OCR plugin without the `available()` guard, so outside the phone app it rejects with a raw `Cannot read properties of undefined` TypeError instead of the friendly message the comment at lines 22–23 promises. Fix: reuse the `available()` check in `tekst`.

- **LOW** — `moduly/notatki/notatki.js`, `remove` (lines 84–88): the audio blobs are deleted before the note; if the second transaction fails, the note survives referencing recordings that no longer exist. Fix: delete the note first, then its audio (orphan audio is harmless).

- **LOW** — `moduly/synchronizacja/synchronizacja.js`, `listaFolderu` (line 235): the daily 50 MB budget is charged with `JSON.stringify(list).length` (UTF-16 code units of Drive folder metadata), while real file traffic is counted in bytes elsewhere (lines 236, 247, 302), so the budget accounting is inconsistent. Fix: do not count listings, or count actual transferred bytes.

- **LOW** — `moduly/szkielet/src/czesci/DodajZdjecie.vue` (line 8): three icons are hard-coded as inline SVG data URIs, while `PRZEPIS.md` line 56 allows only Ionicons imported from `ionicons/icons` and forbids own SVG in the interface (no written exception is visible within the audited files). Fix: import the matching Ionicons instead of embedding data URIs.

## Summary

Part 8 (base modules, raporty, synchronizacja and the shared szkielet parts) is careful overall: documented invariants, serialised stores, fail-closed checks and honest error paths dominate; kafelek, klocek, konto, powrot, podmien and przycisk are clean. The main defect cluster is in raporty: one report saved without a PDF permanently stalls the whole Drive sync (and its cleanup), and the browser happily queues a 0-byte PDF as success. Next in importance: the phone↔tablet merge logic that decides data ownership has no automated test (admitted in the module README), the notes UI runs its IndexedDB chains without any error handling, and the news module drops its cached job items on a failed channel fetch despite promising to keep them. Remaining items are small NaN/format guards, fail-open checks and one icon-rule deviation.