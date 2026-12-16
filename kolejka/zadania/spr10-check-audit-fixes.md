# Task spr10 (Grzegorz 16/12/2026: check the audit fixes): check that 1 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap098-fix-audit-findings-odczyt-js.md`
- `docs/audyt/sprawdzenie/nap098.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr10.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap098.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr10.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr10.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
