# Task ps06 (Grzegorz 22/12/2026: "1 tak" (PR 289 points 1 and 7 split into small queue tasks; Claude reviews all before merge)): the sync README describes the store in 16 parts

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/README.md`
- `moduly/synchronizacja/synchronizacja.js`

## Change / create
- `moduly/synchronizacja/README.md`

## Background
Task ps05 moved each store on Drive from one file `<magazyn>.json` to 16 files `<magazyn>.NN.json`, and task ps03 added the field merge. The README still describes one file per store and the newer record winning as a whole.

## What to do
- In `README.md`, in Polish like the rest of the file: in the sentence with `jeden plik JSON na magazyn` write that the store is in 16 files `<magazyn>.NN.json`; in the sentence with `plik magazynu pobierany tylko, gdy się zmienił` write that only a changed part is downloaded and sent; add one sentence that the old single file `<magazyn>.json` is read once, split into parts and removed when nobody changed it meanwhile; add one sentence that the same record changed on two devices is merged field by field, and only a field changed on both sides takes the newer change (`przegląd 07/12/2026, pkt 1 i 7`). No other change. No test is needed: no behaviour changes.
- Do not change any other file. Keep every other function as it is.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- Only `moduly/synchronizacja/README.md` changed.
