# Task spr06 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap056-fix-audit-findings-questions-store-js.md`
- `docs/audyt/sprawdzenie/nap056.diff`
- `kolejka/zadania/nap057-fix-audit-findings-reactive-tree-js.md`
- `docs/audyt/sprawdzenie/nap057.diff`
- `kolejka/zadania/nap058-fix-audit-findings-reactive-report-js.md`
- `docs/audyt/sprawdzenie/nap058.diff`
- `kolejka/zadania/nap059-fix-audit-findings-settings-css.md`
- `docs/audyt/sprawdzenie/nap059.diff`
- `kolejka/zadania/nap061-fix-audit-findings-update-js.md`
- `docs/audyt/sprawdzenie/nap061.diff`
- `kolejka/zadania/nap062-fix-audit-findings-start-ui-js.md`
- `docs/audyt/sprawdzenie/nap062.diff`
- `kolejka/zadania/nap063-fix-audit-findings-vantify-import-js.md`
- `docs/audyt/sprawdzenie/nap063.diff`
- `kolejka/zadania/nap064-fix-audit-findings-form-ui-js.md`
- `docs/audyt/sprawdzenie/nap064.diff`
- `kolejka/zadania/nap065-fix-audit-findings-wersja-js.md`
- `docs/audyt/sprawdzenie/nap065.diff`
- `kolejka/zadania/nap066-fix-audit-findings-readme-md.md`
- `docs/audyt/sprawdzenie/nap066.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr06.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap056, nap057, nap058, nap059, nap061, nap062, nap063, nap064, nap065, nap066.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr06.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr06.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
