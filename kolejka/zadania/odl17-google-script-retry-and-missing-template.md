# Task odl17 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): google script retry and missing template

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/Code.gs.txt`

## Change / create
- `inspekcje/Code.gs.txt`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, MEDIUM: `inspekcje/Code.gs.txt:131-142`: files are built before the mail is sent and `sent_<id>` is written only after, so a retry makes a second set. On a retry, reuse the files already made for the same id instead of building a second set, and write `sent_<id>` only after the mail was sent.
- CONFIRMED, LOW: `inspekcje/Code.gs.txt:100-102`: a missing template is returned as data, so the client error path never runs. Return it as an error the client already handles.
- Do not touch the shared key code (lines 48-52, 62, 73) or the page fetch (line 60). This file runs in Google Apps Script; it is not run on this computer. The person deploys it.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
