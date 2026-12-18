# Task syn03 (Grzegorz 18/12/2026 15:28–15:30, sync safety, part 3 of 3): status bar shows the space pause and the MB still to sync

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/czesci/PasekWysylki.vue`
- `moduly/synchronizacja/README.md` (after syn02: lampka `'miejsce'`, `szacunek()` and the event field `szacunek: { pobrac, wyslac }` in bytes)

## Change / create
- `moduly/szkielet/src/czesci/PasekWysylki.vue`

## Background
Task syn02 made sync pause when the device has 5% free space or less (lampka `'miejsce'`) and estimate the bytes to download and send. The user must see both in the existing "Dysk" dot of the status bar. No new element, icon or layout: only the text and colour of the existing "Dysk" dot (docs/DESIGN-SYSTEM.md: no redesign).

## What to do
- `moduly/szkielet/src/czesci/PasekWysylki.vue`:
  - `KOLOR`: add `miejsce: 'off'` (red, like `limit`).
  - Text of the existing `data-lampka="dysk"` span:
    - `'miejsce'` → `T('Synchronizacja wstrzymana: mało miejsca na urządzeniu', 'Sync paused: device storage almost full')`;
    - `'limit'` → as today;
    - otherwise `T('Dysk', 'Drive')`, and when the estimate has something to move, append ` · ↓ X MB ↑ Y MB` (only the non-zero parts), with MB = bytes / 1048576 rounded to one decimal, at least `0.1` when bytes > 0.
  - Keep the estimate in a `ref` filled from `e.detail.szacunek` in `czytajDysk` and from `Y().szacunek()` on mount (if the function exists).
  - Update the comment at the top (the "Dysk" light), in Polish like the rest of the comment: red also means sync paused for low storage (5%), the text shows the MB estimate (Grzegorz 18/12/2026).
- Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const s=require('fs').readFileSync('moduly/szkielet/src/czesci/PasekWysylki.vue','utf8');if(!/miejsce:\s*'off'/.test(s)||!/mało miejsca na urządzeniu/.test(s)||!/szacunek/.test(s))process.exit(1)"` exits 0.
