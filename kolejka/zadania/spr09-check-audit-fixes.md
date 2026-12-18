# Task spr09 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap088-fix-audit-findings-szkielet-css.md`
- `docs/audyt/sprawdzenie/nap088.diff`
- `kolejka/zadania/nap089-fix-audit-findings-readme-md.md`
- `docs/audyt/sprawdzenie/nap089.diff`
- `kolejka/zadania/nap090-fix-audit-findings-wzory-js.md`
- `docs/audyt/sprawdzenie/nap090.diff`
- `kolejka/zadania/nap091-fix-audit-findings-zbuduj-cjs.md`
- `docs/audyt/sprawdzenie/nap091.diff`
- `kolejka/zadania/nap092-fix-audit-findings-mowaplugin-kt.md`
- `docs/audyt/sprawdzenie/nap092.diff`
- `kolejka/zadania/nap093-fix-audit-findings-calendar-ui-js.md`
- `docs/audyt/sprawdzenie/nap093.diff`
- `kolejka/zadania/nap094-fix-audit-findings-handover-core-js.md`
- `docs/audyt/sprawdzenie/nap094.diff`
- `kolejka/zadania/nap095-fix-audit-findings-vantify-akcje-js.md`
- `docs/audyt/sprawdzenie/nap095.diff`
- `kolejka/zadania/nap096-fix-audit-findings-form-ui-css.md`
- `docs/audyt/sprawdzenie/nap096.diff`
- `kolejka/zadania/nap097-fix-audit-findings-raporty-js.md`
- `docs/audyt/sprawdzenie/nap097.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr09.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap088, nap089, nap090, nap091, nap092, nap093, nap094, nap095, nap096, nap097.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr09.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr09.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
