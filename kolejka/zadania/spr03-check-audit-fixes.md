# Task spr03 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap024-fix-audit-findings-reactive-store-js.md`
- `docs/audyt/sprawdzenie/nap024.diff`
- `kolejka/zadania/nap025-fix-audit-findings-reactive-vantify-js.md`
- `docs/audyt/sprawdzenie/nap025.diff`
- `kolejka/zadania/nap026-fix-audit-findings-reactive-js.md`
- `docs/audyt/sprawdzenie/nap026.diff`
- `kolejka/zadania/nap027-fix-audit-findings-settings-ui-js.md`
- `docs/audyt/sprawdzenie/nap027.diff`
- `kolejka/zadania/nap028-fix-audit-findings-i-flushing-js.md`
- `docs/audyt/sprawdzenie/nap028.diff`
- `kolejka/zadania/nap029-fix-audit-findings-i-formularz-js.md`
- `docs/audyt/sprawdzenie/nap029.diff`
- `kolejka/zadania/nap030-fix-audit-findings-i-formularz-js.md`
- `docs/audyt/sprawdzenie/nap030.diff`
- `kolejka/zadania/nap031-fix-audit-findings-i-ekrany-js.md`
- `docs/audyt/sprawdzenie/nap031.diff`
- `kolejka/zadania/nap032-fix-audit-findings-i-checklista-js.md`
- `docs/audyt/sprawdzenie/nap032.diff`
- `kolejka/zadania/nap033-fix-audit-findings-flush-js.md`
- `docs/audyt/sprawdzenie/nap033.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr03.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap024, nap025, nap026, nap027, nap028, nap029, nap030, nap031, nap032, nap033.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr03.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr03.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
