# WYNIK spr09

nap088 — moduly/szkielet/src/szkielet.css:423 — FIXED — the comment now says 34 px, matching the unchanged 34px value, so the stated and actual padding agree and nothing on screen changes.
nap089 — moduly/wyglad/README.md:8 — FIXED — the table row now describes the real Poświata entry effect (emerges from a slight shrink and brightens; slight enlargement on Wstecz) instead of the wrong slide-from-right/left claim.
nap090 — moduly/wzory/wzory.js:102,114-115 — FIXED — the body slice and the DOL_RAMKI split now check every index and throw REPORT_TEMPLATE_MISSING instead of feeding truncated or duplicated XML into a report, and a node test covers both failure modes; valid templates build exactly as before.
nap091 — tools/bot-vantify/zbuduj.cjs:7 — FIXED — a git failure now prints a visible PL+EN message and the build continues without a commit stamp, and missing input files throw readable PL+EN errors; the extra 10 s git timeout follows the queue safety rule, and output is unchanged when git and inputs are fine.
nap092 — app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt:32 — FIXED — the WAV check now compares the full RIFF and WAVE magic bytes instead of two single characters, rejecting foreign garbage while valid recordings pass identically; no node test was added, correctly, since Kotlin cannot be required.
nap093 — app/www/calendar-ui.js:15 — FIXED — the graf flag is removed from wykonaj and all its call sites, so every action's error goes through errText instead of non-shift actions showing raw codes, with tests for both paths and no change on success.
nap094 — app/www/handover-core.js:7 — FIXED — statistics() now increments only the four known status keys, so a stray status is skipped instead of creating a NaN counter, and known statuses behave identically with a regression test added.
nap095 — app/www/vantify-akcje.js:151 — FIXED — the hidden 6324 default is gone: run() ends with an explicit {status:"error",code:"site"} when no site is given, and the only caller that always passes site sees no change.
nap096 — inspekcje/form-ui.css:4–31,54–71 — FIXED — the flagged bare selectors are scoped under #v-form following the file's existing pattern, with declarations untouched and no new !important, so the inspection screen renders the same; .recmode/.isec/.gone stay global but target form-screen state classes and IDs, and .gone sits outside the flagged lines.
nap097 — moduly/raporty/raporty.js:78 — FIXED — the stale-send guard now compares both `at` values through msAt() (number or Date.parse), so mixed ISO/number types no longer make the comparison NaN and silently replace a newer report, while same-type behaviour is unchanged.

Counts: FIXED 10, PARTLY 0, NOT FIXED 0, BEHAVIOUR CHANGE 0.
