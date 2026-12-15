# Audit part 6 of 12

Files read in this part:

- `app/www/wersja.js`
- `app/www/zdjecia-ui.js`
- `docs/ARCHITECTURE.md`
- `docs/CALENDAR_HANDOFF.md`
- `docs/DESIGN-SYSTEM.md`
- `docs/HANDOVER_HANDOFF.md`
- `docs/KEYS_HANDOFF.md`
- `docs/POWERTRACE_HANDOFF.md`
- `docs/PRODUCT.md`
- `docs/PYTANIA_HANDOFF.md`
- `docs/QUALITY.md`
- `docs/REACTIVE_HANDOFF.md`
- `docs/SETTINGS_HANDOFF.md`
- `docs/ZALEZNOSCI.md`
- `docs/ZASADY.md`
- `docs/podzial-modulow.md`
- `docs/settings-plan.md`
- `docs/settings-progress.md`
- `docs/superpowers/plans/2026-10-31-keys.md`
- `docs/superpowers/plans/2026-10-31-powertrace.md`
- `docs/superpowers/plans/2026-10-31-questions.md`
- `docs/superpowers/plans/2026-11-01-reactive.md`
- `inspekcje/Code.gs.txt`
- `inspekcje/README.md`
- `inspekcje/flush.js`
- `inspekcje/form-ui.css`
- `inspekcje/form-ui.js`
- `inspekcje/i-checklista.js`
- `inspekcje/i-ekrany.js`
- `inspekcje/i-flushing.js`
- `inspekcje/i-formularz.js`

## Findings

- **HIGH — `inspekcje/Code.gs.txt` `linkDoTelefonu` (L48–52), `doGet` (L56–62), `doPost` (L69–81):** the only protection for a script that writes to the owner's Drive and sends mail as the owner is one shared key, and the code ships it in the clear: `linkDoTelefonu` builds `appUrl#api=…&key=…` and the README (L27) tells the owner to email it to himself, while `doGet` injects the same key into the page as `window.GAS_KEY`. Anyone who reads that mail, the phone's browser history or the page source gets permanent, unrotatable write access, and ZASADY.md R17 ("no secret reaches JavaScript") is violated by the injection. Fix: drop the shared key in favour of the Apps Script user identity (`google.script.run` with `withUserSuccess`/OAuth) or at least a short-lived per-session token that is never placed in a URL or emailed.

- **MEDIUM — `inspekcje/Code.gs.txt` `submit_` (L131–142):** the DOCX, PDF and photos are created on Drive *before* `MailApp.sendEmail`, and the `sent_<id>` idempotency marker is written only after the mail succeeds. If the mail throws (quota, bad recipient, temporary Gmail error) the queue retries the same report id and creates a second full set of files, so the owner ends up with duplicates and an email that does not match the first set. This is exactly the interruption case QG-023 and PROD-026 require to be covered. Fix: write `sent_<id>` before sending (or name the files after `p.id` and reuse files already found by name) so a retry reuses instead of duplicating.

- **MEDIUM — `inspekcje/Code.gs.txt` `doGet` (L60):** the page is fetched live from `raw.githubusercontent.com/…/main/inspekcje/index.html` on every request and then served from the script's own origin with the key injected. Any push to `main` therefore changes what the deployed script serves, with no pinning, no review and no way to roll back from the script side, and the script stops working whenever GitHub is unreachable. Fix: pin `CFG.pageUrl` to a release tag/commit SHA (or inline the page) and fail with a visible message instead of serving whatever `main` holds.

- **MEDIUM — `inspekcje/i-flushing.js` L61–78:** the sheet-reading queue is built as `kolejkaKartek = kolejkaKartek.then(…)` and the outer `.then` callback has no `.catch` (the `.catch` on L77 only covers the inner chain). One synchronous throw inside the callback (`OESTFlush.przesunZdjecia`, `OESTFlush.przesun`, `reportDate()`) leaves `kolejkaKartek` rejected, so every later "Read the sheet again" silently does nothing for the rest of the session and only produces an unhandled rejection. Fix: attach the handler as `kolejkaKartek = kolejkaKartek.then(…, function (e) { say(…) })` or wrap the callback body in try/catch.

- **MEDIUM — `inspekcje/i-formularz.js` `resetForm` (L155):** `states = cur.type.checks.map(…)` is unguarded, although every other consumer of the same field guards it (`ppmCounts` L29 `cur.type && cur.type.checks`, `applyNeeds` L89 `RD.pytaniaMozliwe`, `ppmCounts` L32 wraps `failCount()` in try/catch). A type without a `checks` list (the `temp`/`plain`/`folder` forms that L73–75 hide `#ck` for) throws a TypeError inside `openForm` (L11) and the inspection never opens. Fix: `states = (cur.type.checks || []).map(…)` like `temps` already does on L160.

- **MEDIUM — `inspekcje/i-formularz.js` L81 + L93–98:** `qSaved` (answers kept when the questions switch is turned off) is not in the reset list of `resetForm` (L153 resets `susN`, `rsel`, `override`, `faultsOn`, …), and L96 restores it whenever all current states are `"na"`. Answers saved for one inspection can therefore be pasted into a different inspection type opened next, with a different number of checks. Fix: clear `qSaved` in `resetForm` together with the other per-form state.

- **MEDIUM — `inspekcje/i-formularz.js` `applyNeeds` (L87) vs `inspekcje/i-flushing.js` L55:** for flushing types the persisted PPM need wins unconditionally — `if (fl.on !== !!n.q) { fl.on = !!n.q; … }` — so the `#flOn` checkbox the engineer ticks ("Nasz raport") is overwritten on the next `applyNeeds()`/`formMode()` call and the switch snaps back. Two owners for one state. Fix: let the user's toggle win for the current form and persist it, or disable the checkbox when the need is forced (as L17 already does for weekly lists).

- **MEDIUM — `inspekcje/i-formularz.js` `hasWord` (L108):** `var F = cur.type && cur.type.flush;` is dead and the expression returns `true` for every type (`!cur.type.temp ? true : !!(cur.type && cur.type.temp)`), so `syncSendHint` (L118) always advertises "PDF + Word → address" even for a form that produces no Word report. The hint under Send is the engineer's only preview of what leaves the phone. Fix: derive it from the type's actual output (e.g. `!!cur.type && !cur.type.temp && RD.hasWord(cur.type)`) instead of a constant `true`.

- **MEDIUM — `inspekcje/i-ekrany.js` `leave` (L31):** `saveDraftNow().then(… ).then(function () { location.replace(url); })` has no rejection handler, so if the draft write fails (IndexedDB quota, private mode, corrupted store) the Back button does nothing at all — no message, no navigation — and the engineer is stuck on the screen with an inspection that is not saved. Fix: add `.catch(function (e) { say(…); })` and still navigate (or ask) instead of failing silently.

- **MEDIUM — `inspekcje/i-ekrany.js` `norm` (L66–69) and `renderList` (L88):** a device code that `RD.wieza` cannot parse silently gets `loc: "Tower B"`, and the group order is a hard-coded `["Tower A", "Tower B", "Pavilion"]`. An invented tower then flows into `where(d)` (L77) and into the report header Location field, so a report can state a location the engineer never selected. Fix: keep the location empty when it cannot be derived (the report template already treats an empty Location as valid) and build the group order from the data.

- **MEDIUM — `inspekcje/i-checklista.js` `suggestOverall` (L97–101):** the function rewrites `#ov` in both directions on every call (`setFault` L82, `allOk` L91), so a hand-picked Overall made from the ⋮ menu (form-ui.js L47 documents manual selection as supported) is silently reverted the next time a fault is ticked, and the engineer's deliberate "Requires attention" disappears from the report. Fix: remember that the user chose the value and only auto-suggest while it is still untouched.

- **MEDIUM — `inspekcje/flush.js` `start` (L61) + `fill` (L16–17):** a flushing form starts with `week: 0`, and `fill` builds the column names as `"c" + (2 * d.week - 1)` / `"c" + 2 * d.week`, i.e. `c-1` and `c0`, which match no placeholder — both week columns are silently left empty while `summary` (L28–31) still reports "All outlets flushed". A report can therefore claim a full flush with no week marked. Fix: refuse to build (or force the choice) when `week` is not 1–5, as PROD-024 requires the engineer to pick the week.

- **MEDIUM — `inspekcje/flush.js` `mapaKranow` (L62–68) / `migrujSzkic` (L69–76):** for a draft saved before tap names existed the mapping is purely positional (`return dfl.taps.map(function (t, i) { return i < names.length ? i : null; })`), so if the configured tap list was reordered or renamed since the draft was written, the engineer's answers and notes are attached to different outlets and the report says the wrong tap was flushed. Fix: refuse positional migration when the tap names are not identical (return `null`, which the caller already treats as "cannot move safely") and ask the engineer to re-enter.

- **MEDIUM — `app/www/zdjecia-ui.js` `errText` (L30):** the last pattern before the generic fallback is `/AbortError|Failed to fetch|TypeError/`, which maps *any* `TypeError` (a bug in the sync code, a missing global, a malformed blob) to "No internet or weak signal. Photos will wait for the next attempt." Real defects are reported to the user as a network problem and QG-002 ("a test must not hide unhandled errors") is broken in the UI layer. Fix: match only `AbortError`/`Failed to fetch` and let everything else reach `OESTBledy.text`.

- **MEDIUM — `app/www/zdjecia-ui.js` `auto` (L36–38):** the whole background upload chain ends in `.catch(function () {})`, so a failed Drive sync (token revoked, folder limit, quota) leaves no trace for the user or the log; photos simply stop uploading and the screen keeps showing "waiting to upload". Fix: keep the silent path for the Wi-Fi/paused early returns only, and surface repeated failures through `msg`/`OESTBledy`.

- **MEDIUM — `app/www/zdjecia-ui.js` `delPhoto` (L109–110):** `for (var i = 0; Z.busy() && i < 600; i++) await new Promise(… 500)` blocks the delete action for up to five minutes with no progress, no cancel and no way to know it is waiting; on a slow upload the tap looks like a dead button. Fix: wait on the sync promise itself (or a bounded timeout with a visible "uploading, try again" message) instead of polling.

- **LOW — `inspekcje/Code.gs.txt` `getSetup_` (L100–102):** a missing template is returned as data (`out.error = …`) inside a successful result, so `doPost` (L76) wraps it as `{ result: { error } }` and the client's error path never runs; the app starts "online" and only fails later when a report is built. Fix: `throw new Error(…)` like the other failure paths in the file.

- **LOW — `inspekcje/flush.js` L7–8:** `var tools = root.OESTNarzedzia || (typeof require === "function" && require(…))` is followed immediately by `tools.esc` / `tools.pad` with no check, so a missing `moduly/narzedzia` script turns into a load-time `TypeError` that kills the rest of `flush.js` with no message pointing at the cause. Fix: fail with an explicit error naming the missing module.

- **LOW — `inspekcje/i-formularz.js` L138–145:** the send-settings dialog uses `.then(…).finally(…)` with no `.catch`; a throw inside the handler (`PPM.setNeeds`, `formMode`, `suggestOverall`) becomes an unhandled rejection and the dialog closes as if nothing happened. Fix: add a `.catch` that reports through `say`/`OESTBledy`.

- **LOW — `inspekcje/i-ekrany.js` L40:** navigation is still bound with the deprecated `data-go` attribute; ZASADY.md R26 (L38) requires `data-nav` / `data-okno` / `data-akcja` and says `data-go` disappears. Fix: migrate the marker to `data-nav`.

- **LOW — `inspekcje/i-checklista.js` L15–20 and `setFault` (L68–70):** an out-of-range temperature is signalled only by `el.color = "danger"` (no text or icon, and `cur.type.slots[i][1]` is indexed unguarded), and `setFault` dereferences `FAULTS.filter(…)[0]` without checking it exists. Fix: add a textual marker for the out-of-range state and guard the lookup.

- **LOW — `app/www/zdjecia-ui.js` L7 and `zapisz` (L84–87):** `if (!Z) return;` makes the whole Photos screen silently empty when the module is missing, and `+u.phoneLimitMB` / `+u.warnMB` are stored without validation, so a non-numeric input writes `NaN` limits that then flow into `pasek()` (L45) and the settings screen. Fix: report the missing module and validate/normalise the numbers before saving.

- **LOW — `app/www/zdjecia-ui.js` `delPhoto` (L112–116):** the Drive file is removed first and the local record only afterwards (`await Z.remove(r.id)`); if the local removal fails the phone keeps a photo whose `driveId` points at a deleted file. Fix: remove locally first, or reconcile the record if the local removal fails.

- **LOW — `inspekcje/form-ui.css` L33 + `inspekcje/form-ui.js` L52:** the collapsed-checklist styles key on `.isec.shut`, but the only toggle in the audited code sets `$("ck").hidden` and nothing ever adds the `shut` class, so the chevron never flips to "⌄" and `.isec.shut #ck{display:none}` is dead CSS. Fix: toggle the class in the `#ckTitle` handler (or drop the `.shut` rules).

- **LOW — `inspekcje/form-ui.css` (e.g. L4–9, L12–33, L54–71):** most selectors carry no screen prefix and the file is full of `!important` (L3, L16, L19, L21–23, L27, L28, L31, L37, L42, L61), which ZASADY.md R11 (L23) forbids for screen styles ("each selector prefixed with the screen, no new `!important`"). Fix: prefix the selectors and replace the `!important` overrides with specificity.

- **LOW — `app/www/wersja.js` L2:** the generated metadata is `"numer":null,"nazwa":null` and the newest changelog entry is 09/11/2026, while `docs/PRODUCT.md` records approved changes up to 04–05/12/2026 (e.g. PROD-055, L58) — the version screen cannot show a current version or list recent changes. Fix: make the generator fail (or fill in) when it cannot resolve the version, and refresh the changelog.

- **LOW — `docs/podzial-modulow.md` L5, L61–63, L74–85 vs `docs/ARCHITECTURE.md` L19:** the split document still describes the `inspekcje/i-*.js` extraction as work to be done ("Ten dokument nie przenosi kodu", "Kto wykonuje kroki", a 17-step table), while ARCHITECTURE.md already lists all fifteen `i-*.js` files as the current structure and they exist on disk. An agent following this document would redo a finished split. Fix: mark the executed steps as done or move the document to a history folder.

- **LOW — `docs/podzial-modulow.md` L8 and L77 vs the current test run:** the document records the gate as "`npm test` w `app/`: 438/438 PASS" (measured 22/11/2026) and requires "438+ PASS" after every step, but `npm --prefix app test` run for this audit reports 123 tests / 123 pass / 0 fail. Either the suite lost scenarios (QG-014 protects a changed test file from losing assertions, not test files from being removed) or the documented number was measured with a different command; in both cases the documented gate number is wrong and misleading for the next agent. Fix: re-measure, correct the number in the document and state the exact command it belongs to.

- **LOW — `inspekcje/README.md` L20:** the deployment step that fills in `CFG` lists `email`, `site`, `engineer`, `devices` and `extraEmails` but omits `appUrl` and `pageUrl` (Code.gs.txt L29–30), which decide both the link the phone opens and the page the script serves; leaving the sample values in place makes the deployed script point at someone else's repo. Fix: add `appUrl`/`pageUrl` to step 3 of the deployment instructions.

## Summary

- Part 6 covers the inspection front end (`inspekcje/i-*.js`, `flush.js`, `form-ui.*`), the Apps Script backend (`Code.gs.txt`) and the Photos screen adapter (`app/www/zdjecia-ui.js`).
- The code is dense but mostly consistent; the recurring weakness is error handling: promise chains without `.catch` (i-flushing queue, `leave`, send-settings dialog) and blanket catch-alls that report bugs as network problems.
- One HIGH finding: the shared Apps Script key is emailed as a URL and injected into page JavaScript, the only gate on Drive writes and mail-as-owner.
- Three most important problems: (1) the key handling in `Code.gs.txt`; (2) `submit_` creating duplicate Drive files when the mail fails, plus `flush.js` emitting a "All outlets flushed" report with no week selected; (3) silent failures in the inspection UI (`leave`, `applyNeeds`, `suggestOverall`, `hasWord`) that mislead the engineer about what was saved and what will be sent.
- No code was changed. Verification: `npm --prefix app test` → 123 tests, 123 pass, 0 fail (8.7 s); the 438-test figure quoted in `docs/podzial-modulow.md` does not match this run.
