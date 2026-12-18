# Task spr07 (Grzegorz 16/12/2026: check the audit fixes): check that 10 fixes match their findings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `kolejka/zadania/nap067-fix-audit-findings-i-szkic-js.md`
- `docs/audyt/sprawdzenie/nap067.diff`
- `kolejka/zadania/nap068-fix-audit-findings-i-word-js.md`
- `docs/audyt/sprawdzenie/nap068.diff`
- `kolejka/zadania/nap070-fix-audit-findings-model-js.md`
- `docs/audyt/sprawdzenie/nap070.diff`
- `kolejka/zadania/nap071-fix-audit-findings-narzedzia-js.md`
- `docs/audyt/sprawdzenie/nap071.diff`
- `kolejka/zadania/nap072-fix-audit-findings-ladowanie-js.md`
- `docs/audyt/sprawdzenie/nap072.diff`
- `kolejka/zadania/nap073-fix-audit-findings-glos-js.md`
- `docs/audyt/sprawdzenie/nap073.diff`
- `kolejka/zadania/nap074-fix-audit-findings-eksport-vantify-js.md`
- `docs/audyt/sprawdzenie/nap074.diff`
- `kolejka/zadania/nap075-fix-audit-findings-synchronizacja-js.md`
- `docs/audyt/sprawdzenie/nap075.diff`
- `kolejka/zadania/nap076-fix-audit-findings-dodajzdjecie-vue.md`
- `docs/audyt/sprawdzenie/nap076.diff`
- `kolejka/zadania/nap077-fix-audit-findings-mojeraporty-vue.md`
- `docs/audyt/sprawdzenie/nap077.diff`

## Change / create
- `docs/audyt/sprawdzenie/WYNIK-spr07.md` (NEW)

## What to do
- Each task file above lists audit findings; the `.diff` file with the same number is the change that task made in the code. Read each pair: nap067, nap068, nap070, nap071, nap072, nap073, nap074, nap075, nap076, nap077.
- For each finding decide one verdict: FIXED (the diff removes the problem), PARTLY (some of it is left: say what), NOT FIXED (say why), or BEHAVIOUR CHANGE (the diff changes what the person sees when nothing goes wrong: say what).
- Also flag a diff that touches something the finding did not ask for.
- Do not change any code. Write the results only into `docs/audyt/sprawdzenie/WYNIK-spr07.md`: one line per finding, in the form `napNNN — file:line — VERDICT — one sentence`, then a last line with the counts of each verdict.

## Done when
- `docs/audyt/sprawdzenie/WYNIK-spr07.md` exists with one line per finding.
- Run before finishing: `npm --prefix app test` (all app tests pass).
