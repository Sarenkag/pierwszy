# Task lk01 (Grzegorz 25/12/2026 19:18 "zbierz jakieś zadania ... i wrzuć w kolejkę"; chosen from review 1.5 of 07/12/2026): the report-queue counts on the inspection page count only the signed-in account, like the sending bar

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/wysylka/wysylka.js` (lines 40-46 `mine`, `pending`, `unconfirmed`; line 307 `root.OESTSender`)
- `inspekcje/i-kolejka.js` (lines 270-280)
- `inspekcje/kolejka-widok.js` (lines 20-25, read only)

## Change / create
- `moduly/wysylka/wysylka.js`
- `inspekcje/i-kolejka.js`

## Background
- The sending bar (`OESTSender.count()` / `toConfirm()`) counts only reports of the signed-in Google account (`mine(q)`: no `acct` or the same e-mail). The inspection page counts the same IndexedDB queue again in `i-kolejka.js` `pending()` / `unconfirmed()` without that filter, so "w kolejce: N" and "Do wysłania: N" (`kolejka-widok.js`) can differ from the bar when reports of another account are on the phone.

## What to do
- In `moduly/wysylka/wysylka.js` add `mine: mine` to the object assigned to `root.OESTSender`. Do not write a second copy of the account rule.
- In `inspekcje/i-kolejka.js` `pending()` and `unconfirmed()`: keep the status conditions and also require `(!window.OESTSender || !OESTSender.mine || OESTSender.mine(q))`.
- Only the counts change. The queue list, sending, markSent and every other use of `queue` stay as they are. Do not change `kolejka-widok.js`.
- Do not change texts. Do not change any test. Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where.

## Done when
- `grep -n "mine: mine" moduly/wysylka/wysylka.js` and `grep -n "OESTSender.mine" inspekcje/i-kolejka.js` both find the change.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
