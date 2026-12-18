nap024 — app/www/reactive-store.js:42 — FIXED — startShift now excludes archived shifts in both the existing lookup and the overlap check, so archiving a shift frees its dates.
nap024 — app/www/reactive-store.js:41 — FIXED — a missing photo module now throws PHOTO_MODULE_MISSING and a failing blob read propagates, so unreadable media is no longer returned as null like a deleted record.
nap024 — app/www/reactive-store.js:26 — FIXED — mergeStates spreads clash.jobIds and sh.jobIds with || [] defaults like its neighbours.
nap025 — app/www/reactive-vantify.js:512 — FIXED — j.summary is normalised with String(j.summary || '') before trim(), as fresh() does.
nap025 — app/www/reactive-vantify.js:331-334 — FIXED — a missing photo id list now stops with an explicit "I do not have the list of photos" message instead of reporting the photos as gone from the card.
nap025 — app/www/reactive-vantify.js:15 — FIXED — esc is resolved with ?. at load and open() shows a Polish/English message when the tools module is missing.
nap026 — app/www/reactive.js:274 — FIXED — photoMedia throws an explicit Polish/English error when the photo module is missing, so the fallback no longer throws inside addPhoto; the save-failure copy fallback still works.
nap027 — app/www/settings-ui.js:59 — FIXED — logoutBtn is fetched into a variable and clicked only when it exists.
nap028 — inspekcje/i-flushing.js:61-78 — FIXED — the single .catch now sits on the whole kolejkaKartek.then chain, so a throw in the queue shows the message and the next card read still runs.
nap029 — inspekcje/i-formularz.js:87 — FIXED — fl.on is forced from the PPM need only once per form (qApplied), so a hand checkbox change survives later applyNeeds calls.
nap029 — inspekcje/i-formularz.js:108 — FIXED — hasWord returns false for a flush form with fl.on off, so syncSendHint no longer always advertises Word.
nap029 — inspekcje/i-formularz.js:155 — NOT FIXED — resetForm still maps cur.type.checks unguarded; the diff adds no guard, leaving the unguarded access in place.
nap029 — inspekcje/i-formularz.js:81,93-98,153 — FIXED — resetForm now clears qSaved (and the new qApplied), removing the cross-type paste leak.
nap030 — inspekcje/i-formularz.js:138-145 — FIXED — a .catch before the finally shows a Polish/English alert that nothing was changed, so the send-settings dialog no longer closes as if saved when the write throws.
nap031 — inspekcje/i-ekrany.js:31 — FIXED — leave() adds a rejection handler that shows a Polish/English message and keeps the inspection open instead of failing silently.
nap031 — inspekcje/i-ekrany.js:66-69,88 — FIXED — an unparseable device code maps to "Nieznana/Unknown" instead of Tower B and the group order lives in one GRUPY constant with unknown groups last.
nap031 — inspekcje/i-ekrany.js:40 — NOT FIXED — the diff does not touch the data-go navigation anywhere.
nap032 — inspekcje/i-checklista.js:97-101 — FIXED — a hand change on #ov sets ovRecznie and suggestOverall returns early, so the hand-picked Overall is not rewritten (allOk resets the flag by design).
nap032 — inspekcje/i-checklista.js:18,69 — PARTLY — the FAULTS.filter(...)[0] access is guarded with an early return, but the colour-only out-of-range temperature at line 18 is untouched by the diff.
nap033 — inspekcje/flush.js:61,16-17 — PARTLY — fill() now throws FLUSH_WEEK for a week outside 1-5 so the c-1/c0 keys can no longer be built, but the summary at line 61 is untouched and stays quiet only if it runs after fill.
nap033 — inspekcje/flush.js:62-68 — NOT FIXED — the diff adds no change to the positional draft migration; the old positional mapping remains.
nap033 — inspekcje/flush.js:7-8 — FIXED — a guard throws FLUSH_NARZEDZIA_BRAK when the tools module or esc/pad is missing, before they are taken.
SUM: 17 FIXED, 2 PARTLY, 3 NOT FIXED, 0 BEHAVIOUR CHANGE (22 findings)