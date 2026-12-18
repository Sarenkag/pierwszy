# Task spr04 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap034-fix-audit-findings-zdjecia-ui-js.md`
- `docs/audyt/sprawdzenie/nap034.diff`
- `kolejka/zadania/nap035-fix-audit-findings-i-serwer-js.md`
- `docs/audyt/sprawdzenie/nap035.diff`
- `kolejka/zadania/nap037-fix-audit-findings-notatki-js.md`
- `docs/audyt/sprawdzenie/nap037.diff`
- `kolejka/zadania/nap038-fix-audit-findings-nowosci-js.md`
- `docs/audyt/sprawdzenie/nap038.diff`
- `kolejka/zadania/nap039-fix-audit-findings-czat-vue.md`
- `docs/audyt/sprawdzenie/nap039.diff`
- `kolejka/zadania/nap040-fix-audit-findings-ai-vue.md`
- `docs/audyt/sprawdzenie/nap040.diff`
- `kolejka/zadania/nap041-fix-audit-findings-wiedza-js.md`
- `docs/audyt/sprawdzenie/nap041.diff`
- `kolejka/zadania/nap043-fix-audit-findings-pdfpodgladactivity-java.md`
- `docs/audyt/sprawdzenie/nap043.diff`
- `kolejka/zadania/nap044-fix-audit-findings-keys-store-js.md`
- `docs/audyt/sprawdzenie/nap044.diff`
- `kolejka/zadania/nap045-fix-audit-findings-reactive-kreator-js.md`
- `docs/audyt/sprawdzenie/nap045.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr04.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap034, nap035, nap037, nap038, nap039, nap040, nap041, nap043, nap044, nap045.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr04.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr04.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
