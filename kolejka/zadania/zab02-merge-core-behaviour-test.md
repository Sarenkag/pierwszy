# Task zab02 (Grzegorz 15/12/2026: obvious safety checks from the proposal go in at once): behaviour test for the sync merge core

Needs zab01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `app/tests/synchronizacja.test.cjs`

## Change / create
- `app/tests/scal-wygrywa.test.cjs` (NEW)

## What to do
- This is item 1 of `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`. Write a test only. Change no code in `moduly`.
- Load the module the same way as `app/tests/synchronizacja.test.cjs`: `require('../../moduly/synchronizacja/synchronizacja.js')`. Use `node:test` and `node:assert`, nothing else.
- The test pins the behaviour of the code as it is today. If a case gives a result you did not expect, keep the real result in the assertion and write a comment line above it that starts with "QUESTION:" and says why the result looks wrong. Never change the module to make a test pass.
- Entry shape (from the comment above `rowne` and `wygrywa`): `{ h: fingerprint, t: change time in ms (1 = before the first sync), n: length, u: 1 when deleted }`; a remote entry can also carry `w`, the encoded value.
- Cases for `wygrywa(a, b)`:
- no `b`: true; no `a`: false.
- different `t`: the newer one wins.
- same `t`, different length: the longer one wins; a deleted entry counts as shorter than any kept entry.
- same `t` and same length: the higher `h` wins, so both devices pick the same winner (call it with the two entries swapped and check the results are opposite).
- Cases for `scal(meta, lok, zd)` with small objects of two or three keys:
- a key only on Drive: it goes to `doLokalnie` with its `w`.
- a key only on this device: it goes to the new remote document with `w` from `lok`, and `zmienZdalny` is true.
- a newer remote change: the remote value wins in `doLokalnie`.
- a newer local change: the local value goes to the remote document.
- a newer remote delete of a kept local record: `doLokalnie` gets `null` for that key.
- an older remote delete does not remove a newer local record.
- the same content with different times: both sides get the later time (`przyjmij` for the local side, `zmienZdalny` for the remote side).
- the remote document `p` part is kept in `zdalny.p`.
- One `test(...)` per case, with a short English name. Keep the file under 250 lines.

## Done when
- `app/tests/scal-wygrywa.test.cjs` exists with every case above.
- Run before finishing: `npm --prefix app test` (all app tests pass, the new ones too).
