# Audit part 4 of 12

Files read in this part:
- app/www/questions-proposals.json
- app/www/questions-store.js
- app/www/questions-ui.js
- app/www/reactive-core.js
- app/www/reactive-kreator.js
- app/www/reactive-report.js
- app/www/reactive-store.js
- app/www/reactive-szablony.js
- app/www/reactive-tree.js
- app/www/reactive-vantify.js

## Findings

- HIGH — app/www/questions-ui.js:86 (`ruch`): no guard for a row that is not selected. `wiersz()` (:77) builds a row for every question of the section, selected or not, and passes `q.id` back, but `ruch` does `entry = profile.items.find(...)` and then `n = list.indexOf(entry)` → `-1` for an unselected question; moving "down" takes `other = list[0]` (a real entry) and `[profile.items[i],profile.items[j]] = [...]` runs with `i = profile.items.indexOf(undefined) = -1`, which assigns `profile.items[-1] = <entry>` (a junk `"-1"` property that `structuredClone` in `zapiszWybor` drops) and `profile.items[j] = undefined`, deleting a selected question from the selection. `dirty` is set and no error is shown, so the saved `selections[taskId]` keeps an `undefined` item that the form builder trips over. Fix: `if (!entry) return;` at the top of `ruch()` (and the same guard in `wpis` :84 / `nadpisanie` :85). Reachability note: Pytania.vue is outside this audit's file list, so I could not confirm the screen offers a move control on unselected rows; the defect itself is in questions-ui.js.

- MEDIUM — app/www/questions-store.js:9 (`read`): a plain read performs a write and flags a sync. `read()` goes through `b.update(...)` (readwrite) although the backend has a dedicated read-only `read()` (:4, commented "odczyt bez zapisu – synchronizacja między urządzeniami"), and `b.update`'s `tx.oncomplete` always calls `zgloszenie()` (:2) → `OESTSynchronizacja.zmiana('pytania')`. Opening the Questions screen therefore marks the account dirty and schedules a Drive upload even when nothing changed, and `load()` (:8) can bump `revision` and rewrite the record on a read. Fix: use `b.read` first and fall back to `b.update` only when `load()` really has to migrate (`!old` or `syncProposals` added keys).

- MEDIUM — app/www/reactive-store.js:42 (`startShift`): archived shifts are treated as live. The overlap test `s.shifts.some(x => x.start<=end && x.end>=start)` counts archived shifts, and the `existing` lookup returns an archived shift with identical dates. Every other place in the file excludes them (`mergeStates` :26 `!x.archived&&!sh.archived`, `active()` :39, `saveReactive` :61, `setJobStatus` :44). Result: once a shift is archived its date range can never be reopened — either `SHIFT_OVERLAP` is thrown, or the archived shift is returned and the first `active()` call throws `ARCHIVED`. Fix: add `!x.archived` to both the `existing` lookup and the overlap test.

- MEDIUM — app/www/reactive-vantify.js:512 (`close`): `j.summary.trim()` is called without a guard, while the identical comparison in `fresh()` (:186) uses `String(j.summary||'').trim()`. If the status read returns a job without `summary`, `close()` throws a TypeError after the confirmation dialog and the user gets no message at all. Fix: `String(j.summary||'').trim() !== String(d.vantify.summary).trim()`.

- MEDIUM — app/www/reactive-store.js:41 (`media`): a media record that exists is reported as absent when its blob cannot be read — `const blob = Z && await Z.blob(m.zid).catch(()=>null); return blob ? {...m,blob} : null;`. Callers cannot distinguish "deleted" from "photo module temporarily unavailable", while the entry still references the id in `mediaIds` (DATA-001: unreadable is not "missing"). Fix: rethrow the read error (or return the record without `blob`) so the caller can show a retry state.

- MEDIUM — app/www/reactive-kreator.js:4 and :32 vs :33-51: the comments record "13 zdań … zatwierdził Grzegorz 18/11/2026 17:02 – nie zmieniać bez jego zgody" and "13 zdań zatwierdzonych", but `FIXED` holds 17 keys. The comment is the owner's approval record for text that must not change, so it no longer says which sentences are covered (AI-007/AI-010). Fix: reconcile the count with the owner and list the approved keys — do not edit the sentences to make the number fit.

- LOW — app/www/reactive-core.js:36 (`days`): `Math.max(0, Math.floor((Date.parse(now)-Date.parse(created))/86400000))` returns `NaN` for an unparsable `created` (`Math.max(0,NaN)` is `NaN`), so the clamp never applies and a corrupt date is shown as "NaN" instead of 0. Fix: `const t = Date.parse(created); return Number.isFinite(t) ? Math.max(0, ...) : 0;`.

- LOW — level formatting differs between two documents about the same job: app/www/reactive-core.js:37 (`report`) uses `/^\d+$/` → `L-5`, while app/www/reactive-kreator.js:93 (`where`) and app/www/reactive-vantify.js:93,105 use `/^\d/` → `Level 5`. A level like `5a` gets no `L-` prefix in the Job Sheet but is prefixed in Vantify, and the regexes disagree on partial digits. Fix: one shared level formatter used by core, kreator and vantify.

- LOW — app/www/reactive-store.js:26 (`mergeStates`): `clash.jobIds=[...new Set([...clash.jobIds,...sh.jobIds])]` spreads both without a default, while the same statement defaults `draftHistory` and `recipients` with `|| []`; a shift record without `jobIds` throws inside the sync merge (line 27 `open.jobIds.push` assumes the same). Fix: `[...(clash.jobIds||[]),...(sh.jobIds||[])]`.

- LOW — app/www/questions-store.js:21 (sync `zmien`): validates against `globalThis.OEST_PPM`, while the repository validates against `o.ppm` (:8,:10,:12) and app/www/questions-ui.js:5 binds `P = w.OEST_PPM` once at load — three access points, two sources of truth for the same contract. Fix: pass the repository's ppm into the sync registration instead of reading the global.

- LOW — app/www/questions-store.js:13 (`importBackup`, `replace=true`): `Object.assign(s,incoming)` merges into the live state, so live keys absent from the backup survive; only `proposalKeys` is handled explicitly. A backup without `selections` (or with fewer sections) leaves live selections pointing at ids that no longer exist. Fix: clear the collection keys (`sections`, `questions`, `selections`, `scaleLabels`) before assigning.

- LOW — app/www/questions-store.js:13 (`importBackup`): content-based duplicate detection runs only for `q.status==='proposal'`; the same approved question created on two devices gets different ids and both are imported. `Q.mergeDuplicates` lives in questions-core.js, which was outside this audit's file list, so I could not confirm whether it covers approved questions. Fix: confirm the scope of `mergeDuplicates` and extend the dedupe if it does not.

- LOW — app/www/questions-ui.js:15 (`run`): the guard `if (owner!==… || ticket!==epoch) throw` fires after `fn()` has already committed, and `open()`/`close()` (:16,:17) bump `epoch`, so navigating during a save shows "Not saved / not done: QUESTIONS_ACCOUNT_CHANGED" although the data was written. Fix: throw/report only when the owner actually changed; otherwise refresh state and report success.

- LOW — app/www/questions-ui.js:44 (`nowe`): every manually created question is hardcoded to `source:'Grzegorz'`, regardless of the account owner. Fix: take the source from settings (the same place the sync path reads `owner`).

- LOW — app/www/questions-ui.js:50 (`dzialZapisz`): new sections get `order: s.sections.length`, which collides with existing `order` values and mixes global numbering with the per-parent renumbering in `dzialRuch` (:51, `list.forEach((x,n)=>x.order=n)` over siblings only). Fix: `order = max(order of siblings) + 1`.

- LOW — app/www/questions-ui.js:36,79,85: the scale keys `['A','B','C','D']` are hardcoded in `typ()`, in the option list (`k+' '+s.scaleLabels[k]` → `"D undefined"` for a scale with fewer keys) and in `nadpisanie`'s override object, while the labels themselves are editable data (`scaleLabels`). Fix: derive the keys from `Object.keys(s.scaleLabels)`.

- LOW — app/www/questions-ui.js:71 (`inspekcje`): `taskId = P.tasks[0].id` then `task.form` assumes `OEST_PPM.tasks` is non-empty; an empty list throws a TypeError. `P` is also bound once at module load (:5), so a later change of `OEST_PPM` is invisible. app/www/ppm.js was outside this audit's file list. Fix: guard the empty list and read `w.OEST_PPM` at call time.

- LOW — app/www/reactive-vantify.js:385-386 (`runda`) vs :415 (`licz`): the background poller collects every draft with a waiting Vantify state (job drafts included, target `reactive/job/<jobId>`), while the bell counts only drafts without `jobId`, so the "checking (n)" number can differ from what is actually polled. Fix: use one shared collector for both.

- LOW — app/www/reactive-vantify.js:331-334 (`photosAgain`): `ids` is null when `p.ids.length !== p.hrefs.length`, so every missing href maps to `f = null` and the user is told "the missing photos are no longer on the card" although the card may still hold them — the id list is merely unavailable. Fix: distinguish "no id list" from "photo gone" in the message.

- LOW — app/www/reactive-vantify.js:15: `const SITE = 6324, esc = w.OESTNarzedzia.esc;` resolves a cross-module global at load time with no guard, unlike every other reference in the file (`w.OESTPrzycisk?.ask`, `w.OESTOkna?.komunikat`, `w.OESTCzesci?.okno`, `w.OESTHandover?.repository`) and unlike the sibling modules (`globalThis.OESTNarzedzia || require(...)`). If this script runs before narzedzia.js the whole IIFE throws and all Vantify buttons disappear with only a console error; script order was outside this audit's file list. Fix: resolve `esc` lazily inside `open()`.

- LOW — app/www/reactive-tree.js:4,19: `variants()` builds ids positionally (`prefix-<index>`) and `presets` references them by position (`lock-1`, `automatic-4`, `wc-0`, `appliance-0-fault`, `fence-1`, `lighting-0`), so reordering any `values` array silently re-points a preset to a different fault. Fix: give the preset targets explicit leaf ids.

- LOW — app/www/reactive-report.js:19 (`build`): `await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.72))` is used without a null check (`blob.arrayBuffer()` throws on a failed encode), and the `ImageBitmap` is closed only on the pass-through branch (`if (bitmap.close)`), not after `OESTZdjecia.plotno()`. The same line also uses bare `OESTZdjecia`/`OESTWord` while :18 and :19 guard `OESTWzory`/`OESTWordPdf`. Fix: check `blob` before reading it and close the bitmap in a `finally`.

- LOW — app/www/questions-ui.js:61 (`importPropozycje`): `Q.importProposals(state, raw, chosen, chosen)` passes the same array as the third and fourth argument; questions-core.js was outside this audit's file list, so I could not confirm the intended second parameter. Fix: confirm the signature and pass the intended value.

- Data check (no defect): app/www/questions-proposals.json — 125 items, `format: "oest.questions.proposal"`, `version: 1`, `legacyCount: 27`; no duplicate `section`+`question` pairs; the 27 items without `tags`/`source` are exactly the legacy ones, so `legacyCount` matches the data.

## Summary

Part 4 covers the questions library (store/UI/proposal data) and the Reactive job chain (core, kreator, report, store, szablony, tree, Vantify). The Reactive side is carefully written and the Vantify "never fake a send" rule is respected consistently; the questions UI is where the weakest guards are.
Three most important problems:
1. questions-ui.js:86 `ruch()` corrupts `profile.items` for an unselected row — it deletes a selected question and leaves `undefined` in the saved selection (HIGH).
2. questions-store.js:9 `read()` writes and triggers a sync broadcast on every plain read; reactive-store.js:42 `startShift()` blocks a date range forever once the shift is archived (MEDIUM).
3. reactive-vantify.js:512 `close()` can throw on a job without `summary`, and reactive-store.js:41 `media()` reports an unreadable photo as missing (MEDIUM).
No code was changed; `npm --prefix app test` run after this audit: 123 tests, 123 pass, 0 fail.