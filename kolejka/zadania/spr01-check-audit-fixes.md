# Task spr01 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap001-fix-audit-findings-i-zdjecia-js.md`
- `docs/audyt/sprawdzenie/nap001.diff`
- `kolejka/zadania/nap003-fix-audit-findings-questions-store-js.md`
- `docs/audyt/sprawdzenie/nap003.diff`
- `kolejka/zadania/nap004-fix-audit-findings-vantify-auto-js.md`
- `docs/audyt/sprawdzenie/nap004.diff`
- `kolejka/zadania/nap005-fix-audit-findings-raporty-js.md`
- `docs/audyt/sprawdzenie/nap005.diff`
- `kolejka/zadania/nap006-fix-audit-findings-przegladarka-js.md`
- `docs/audyt/sprawdzenie/nap006.diff`
- `kolejka/zadania/nap007-fix-audit-findings-readme-md.md`
- `docs/audyt/sprawdzenie/nap007.diff`
- `kolejka/zadania/nap008-fix-audit-findings-home-js.md`
- `docs/audyt/sprawdzenie/nap008.diff`
- `kolejka/zadania/nap009-fix-audit-findings-bot-js.md`
- `docs/audyt/sprawdzenie/nap009.diff`
- `kolejka/zadania/nap010-fix-audit-findings-zdjecia-js.md`
- `docs/audyt/sprawdzenie/nap010.diff`
- `kolejka/zadania/nap011-fix-audit-findings-reactive-vantify-js.md`
- `docs/audyt/sprawdzenie/nap011.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr01.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap001, nap003, nap004, nap005, nap006, nap007, nap008, nap009, nap010, nap011.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr01.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr01.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
