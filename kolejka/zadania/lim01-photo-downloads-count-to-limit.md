# Task lim01 (Grzegorz 17/12/2026 19:02 "Tak."; his tablet is on Wi-Fi with a data cap): photo downloads on the tablet count toward the 50 MB daily limit again

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`

## Background
Task zdj01 (earlier today) made the files fetched by `uzupelnij` (missing photos the tablet downloads from Drive) stop counting toward the daily 50 MB limit: `async function pobierz(G, id) { pilnuj(); return G.downloadFile(id); }` no longer counts, and `pobierzDokument` and `pobierzPlik` count on their own with `await policz(rozmiar(b))`. Grzegorz now wants every download to count again, as before zdj01, because his tablet's Wi-Fi has a data cap. Keep everything else zdj01 did (the tablet still finds missing photos on Drive by `oestPhoto`).

## What to do
- `moduly/synchronizacja/synchronizacja.js`:
  - Make `pobierz` count again: `async function pobierz(G, id) { pilnuj(); var b = await G.downloadFile(id); await policz(rozmiar(b)); return b; }`.
  - Remove the extra `await policz(rozmiar(b));` from `pobierzDokument` and from `pobierzPlik`, so no download is counted twice.
  - Do not change the `uzupelnij(...)` call, `LIMIT`, `ODSTEP`, `CISZA`, `dolicz`, `ponadLimit`, `pilnuj` or any other logic.
  - Update the comments that now say downloads by `uzupelnij` do not count (header list "bezpieczniki", the `var LIMIT` line, the comment above `wczytajRuch`/`policz`, the comment above `pobierz`, the comment above `dolicz`) so they say: the limit counts sent and downloaded bytes, also the photos the tablet fetches for itself (Grzegorz 17/12/2026: tablet on Wi-Fi with a data cap).
- `moduly/synchronizacja/README.md`: in the description of the 50 MB limit write the same (sent and downloaded bytes count, also photos fetched by `uzupelnij`).
- Do not change any other file, test or check.
- At the end write one line: what you changed in each of the 2 files.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const s=require('fs').readFileSync('moduly/synchronizacja/synchronizacja.js','utf8');const m=s.match(/async function pobierz\(G, id\)[^\n]*/);if(!m||!/policz/.test(m[0])||(s.match(/policz\(rozmiar\(b\)\)/g)||[]).length!==1)process.exit(1)"` exits 0.
