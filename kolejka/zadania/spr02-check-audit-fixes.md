# Task spr02 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap012-fix-audit-findings-pytania-js.md`
- `docs/audyt/sprawdzenie/nap012.diff`
- `kolejka/zadania/nap015-fix-audit-findings-questions-ui-js.md`
- `docs/audyt/sprawdzenie/nap015.diff`
- `kolejka/zadania/nap016-fix-audit-findings-modelplugin-kt.md`
- `docs/audyt/sprawdzenie/nap016.diff`
- `kolejka/zadania/nap017-fix-audit-findings-vantifyplugin-java.md`
- `docs/audyt/sprawdzenie/nap017.diff`
- `kolejka/zadania/nap018-fix-audit-findings-libreofficeplugin-java.md`
- `docs/audyt/sprawdzenie/nap018.diff`
- `kolejka/zadania/nap019-fix-audit-findings-reportshareplugin-java.md`
- `docs/audyt/sprawdzenie/nap019.diff`
- `kolejka/zadania/nap020-fix-audit-findings-photoscale-java.md`
- `docs/audyt/sprawdzenie/nap020.diff`
- `kolejka/zadania/nap021-fix-audit-findings-calendar-sync-js.md`
- `docs/audyt/sprawdzenie/nap021.diff`
- `kolejka/zadania/nap022-fix-audit-findings-keys-js.md`
- `docs/audyt/sprawdzenie/nap022.diff`
- `kolejka/zadania/nap023-fix-audit-findings-ppm-js.md`
- `docs/audyt/sprawdzenie/nap023.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr02.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap012, nap015, nap016, nap017, nap018, nap019, nap020, nap021, nap022, nap023.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr02.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr02.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
