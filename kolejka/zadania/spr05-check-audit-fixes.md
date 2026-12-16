# Task spr05 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap046-fix-audit-findings-settings-store-js.md`
- `docs/audyt/sprawdzenie/nap046.diff`
- `kolejka/zadania/nap047-fix-audit-findings-kolejka-widok-js.md`
- `docs/audyt/sprawdzenie/nap047.diff`
- `kolejka/zadania/nap048-fix-audit-findings-fragment-vue.md`
- `docs/audyt/sprawdzenie/nap048.diff`
- `kolejka/zadania/nap049-fix-audit-findings-vantifyactivity-java.md`
- `docs/audyt/sprawdzenie/nap049.diff`
- `kolejka/zadania/nap050-fix-audit-findings-calendarplugin-java.md`
- `docs/audyt/sprawdzenie/nap050.diff`
- `kolejka/zadania/nap051-fix-audit-findings-home-js.md`
- `docs/audyt/sprawdzenie/nap051.diff`
- `kolejka/zadania/nap052-fix-audit-findings-powertrace-js.md`
- `docs/audyt/sprawdzenie/nap052.diff`
- `kolejka/zadania/nap053-fix-audit-findings-pogoda-js.md`
- `docs/audyt/sprawdzenie/nap053.diff`
- `kolejka/zadania/nap054-fix-audit-findings-questions-proposals-js.md`
- `docs/audyt/sprawdzenie/nap054.diff`
- `kolejka/zadania/nap055-fix-audit-findings-reactive-core-js.md`
- `docs/audyt/sprawdzenie/nap055.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr05.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap046, nap047, nap048, nap049, nap050, nap051, nap052, nap053, nap054, nap055.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr05.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr05.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
