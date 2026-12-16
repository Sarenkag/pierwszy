# spr10 — check of the audit fixes (nap098)

nap098 — moduly/odczyt/odczyt.js:24 — FIXED — the diff adds the `available()` guard at the top of `tekst()`, rejecting with the same PL/EN message `read()` already uses, so a missing OESTKeys plugin no longer throws a raw `TypeError`; the plugin path and the base64 passed to `recognize` are unchanged (second test) and nothing else in the file is touched, the added `app/tests/nap098.test.cjs` being the test the nap098 task allowed.

Counts: FIXED 1, PARTLY 0, NOT FIXED 0, BEHAVIOUR CHANGE 0.
