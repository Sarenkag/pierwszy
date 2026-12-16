# Task spr08 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap078-fix-audit-findings-wyborzdjec-js.md`
- `docs/audyt/sprawdzenie/nap078.diff`
- `kolejka/zadania/nap079-fix-audit-findings-podgladupdate-vue.md`
- `docs/audyt/sprawdzenie/nap079.diff`
- `kolejka/zadania/nap080-fix-audit-findings-raporty-vue.md`
- `docs/audyt/sprawdzenie/nap080.diff`
- `kolejka/zadania/nap081-fix-audit-findings-notatka-vue.md`
- `docs/audyt/sprawdzenie/nap081.diff`
- `kolejka/zadania/nap082-fix-audit-findings-wysylka-js.md`
- `docs/audyt/sprawdzenie/nap082.diff`
- `kolejka/zadania/nap083-fix-audit-findings-word-js.md`
- `docs/audyt/sprawdzenie/nap083.diff`
- `kolejka/zadania/nap084-fix-audit-findings-readme-md.md`
- `docs/audyt/sprawdzenie/nap084.diff`
- `kolejka/zadania/nap085-fix-audit-findings-main-js.md`
- `docs/audyt/sprawdzenie/nap085.diff`
- `kolejka/zadania/nap086-fix-audit-findings-zdjecia-vue.md`
- `docs/audyt/sprawdzenie/nap086.diff`
- `kolejka/zadania/nap087-fix-audit-findings-chipy-vue.md`
- `docs/audyt/sprawdzenie/nap087.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr08.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap078, nap079, nap080, nap081, nap082, nap083, nap084, nap085, nap086, nap087.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr08.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr08.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
