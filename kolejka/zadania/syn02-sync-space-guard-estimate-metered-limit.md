# Task syn02 (Grzegorz 18/12/2026 15:28–15:30, sync safety, part 2 of 3): sync pauses at 5% free space, estimates MB before syncing, daily limit 200 MB and only on metered networks

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `app/tests/synchronizacja.test.cjs`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `app/tests/synchronizacja.test.cjs`

## Background
Task syn01 added the Android plugin `OESTUrzadzenie.stan()` → `{ wolne, calkowite, taryfowa }` (free bytes, total bytes, metered network).
Grzegorz 18/12/2026: (1) before syncing, count how many MB there are to download and to send, so it can be shown; (2) when free space on the device falls to 5% (or a download would bring it there), pause sync with the reason "low device storage" and resume by itself when space is free again; (3) the daily limit goes up from 50 MB to 200 MB (Grzegorz 15:31: "Chcę je zwiększyć do 200.") and stays only on mobile data and on Wi-Fi that Android marks as metered; on normal Wi-Fi there is no daily limit. Only this, nothing else. The status bar text is task syn03; here only the module.

## What to do
- `moduly/synchronizacja/synchronizacja.js`:
  - New optional dependency `deps.urzadzenie`: `async () => ({ wolne, calkowite, taryfowa })`. If missing or it throws, use `{ wolne: null, calkowite: null, taryfowa: true }` (so the existing tests and the browser keep today's behaviour: limit on, no space check).
  - In `createBrowser`, pass `urzadzenie: function () { var C = w.Capacitor; var P = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.OESTUrzadzenie; return P ? P.stan() : Promise.resolve({ wolne: null, calkowite: null, taryfowa: !N().wifi() }); }`.
  - Keep a module variable `urz` (last device state). At the start of each run in `uruchom` (inside `kolej(...)`, before the loop) refresh it: `urz = await stanUrzadzenia();` and reset a counter `pobraneTeraz = 0`.
  - Metered limit: `ponadLimit(ruch, dzis())` keeps working the same, but every place that STOPS sync because of the limit (`pilnuj`, the check in `jeden`, the check before `listaFolderu` in `uruchom`, and `lampka`) must apply it only when `urz.taryfowa` is true. Bytes are still counted with `policz` on every network (so the counter is right if the network changes later). Add a small helper `function limitDzis() { return urz.taryfowa && ponadLimit(ruch, dzis()); }` and use it in those places. Change `var LIMIT = 50 * 1024 * 1024` to `var LIMIT = 200 * 1024 * 1024`. Do not change `dolicz`, `ponadLimit` or the exports.
  - Space guard: helper `function maloMiejsca(dodatkowe) { return urz.wolne != null && urz.calkowite > 0 && (urz.wolne - pobraneTeraz - (dodatkowe || 0)) < 0.05 * urz.calkowite; }`.
    - In `uruchom`, after refreshing `urz` (and after the list below is read), if `maloMiejsca(szacunek.pobrac)` is true: set `wstrzymane = 'miejsce'`, do not run any store, `oglos()`, return 0. Otherwise `wstrzymane = ''`.
    - In `pobierz(G, id)`: before downloading, `if (maloMiejsca(0)) throw Error('SYNC_MIEJSCE');`; after downloading add the size to `pobraneTeraz` (keep the existing `policz`).
    - Each run re-reads the state, so sync resumes by itself on the next start, return to the app or return of the network once space is free. No new timer.
  - Estimate before syncing: in `uruchom`, once `lista` (the Drive folder list) is read, compute `szacunek = { pobrac, wyslac }` in bytes:
    - `pobrac`: for each registered store, sum `Number(f.size) || 0` of the files in `lista` named `<store>.json` whose `znakPlikow([f])` differs from that store's saved `st.znak` (read `meta|<konto>|<store>` with `czytajStan`); this is what the run will download.
    - `wyslac`: for each store in `niewyslane`, the size of its last sent document if known (`JSON.stringify(st.zd || {}).length`), else 0.
    - If `lista` could not be read (offline, no Drive), keep the previous `szacunek`.
  - `lampka()`: return `'miejsce'` when `wstrzymane === 'miejsce'` (before every other state), `'limit'` only via `limitDzis()`, the rest as today.
  - `oglos` and the event `oest:synchronizacja`: add `szacunek` (`{ pobrac, wyslac }` in bytes) to the detail, and include it in the dedup key so a changed estimate is announced.
  - API: add `szacunek: function () { return szacunek; }` next to `lampka`.
  - Update the header comment lines for `lampka()` (now `'ok' | 'czeka' | 'limit' | 'miejsce'`), the event, and the `bezpieczniki` / `LIMIT` comments, in Polish like the rest of the file: daily limit 200 MB only on a metered network (mobile data, Wi-Fi marked metered); pause at 5% free space; Grzegorz 18/12/2026.
- `moduly/synchronizacja/README.md`: describe the same three rules and the new `szacunek()` / event field and lampka `'miejsce'`.
- `app/tests/synchronizacja.test.cjs`: in the existing limit tests replace 50 MB by 200 MB with the same checks (`S.LIMIT === 200 * MB`; the sum test: 80 MB + 119 MB = 199 MB still allowed, +1 MB = 200 MB stop, +5 MB still stop; titles and the header comment say 200 MB). Then add tests using `create(deps)` with a fake `urzadzenie` (keep every existing test unchanged):
  - limit reached + `taryfowa: false` → sync still sends (lampka not `'limit'`); limit reached + `taryfowa: true` → stops as today;
  - `wolne` below 5% of `calkowite` → no store runs, `lampka() === 'miejsce'`; next run with enough space → syncs and lampka leaves `'miejsce'`;
  - a Drive file of a store changed since last time with `size: '2048'` → `szacunek().pobrac === 2048` after a run with that list.
- Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const s=require('fs').readFileSync('moduly/synchronizacja/synchronizacja.js','utf8');if(!/maloMiejsca/.test(s)||!/limitDzis/.test(s)||!/'miejsce'/.test(s)||!/szacunek/.test(s)||!/OESTUrzadzenie/.test(s)||!/0\.05/.test(s)||!/LIMIT = 200 \* 1024 \* 1024/.test(s))process.exit(1)"` exits 0.
