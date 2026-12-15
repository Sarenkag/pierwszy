# Task audyt13 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): join the 12 audit parts into one report

Needs audyt01, audyt02, audyt03, audyt04, audyt05, audyt06, audyt07, audyt08, audyt09, audyt10, audyt11, audyt12.

## Read (only these)
- `docs/audyt/czesc-01.md`
- `docs/audyt/czesc-02.md`
- `docs/audyt/czesc-03.md`
- `docs/audyt/czesc-04.md`
- `docs/audyt/czesc-05.md`
- `docs/audyt/czesc-06.md`
- `docs/audyt/czesc-07.md`
- `docs/audyt/czesc-08.md`
- `docs/audyt/czesc-09.md`
- `docs/audyt/czesc-10.md`
- `docs/audyt/czesc-11.md`
- `docs/audyt/czesc-12.md`
- `kolejka/PROJECT-RULES.md`

## Change / create
- `docs/audyt/RAPORT.md` (NEW)

## What to do
- Read the 12 part reports listed under Read. Do not read code files: the parts already hold every finding.
- Write `docs/audyt/RAPORT.md` with these sections, in this order:
- '# OEST app audit (Qwen, shared queue)' and one line with the date and the number of parts.
- '## Top 10' with the ten most serious findings across all parts, each with file, line or function, severity and the fix idea.
- '## Findings by area' with subsections Android native, web front end, modules, inspections, quality and CI, docs. Put every HIGH and MEDIUM finding from the parts under its area. When two parts report the same problem, write it once and name both places.
- '## Patterns' with problems that repeat in three or more files, each with the list of files.
- '## LOW findings' as a short list, one line each.
- '## Summary' of at most 15 lines: the overall state of the app and the order in which to fix things.
- Keep every file path and line exactly as the parts give them. Add no finding that is not in a part.
- Change no other file.

## Done when
- `docs/audyt/RAPORT.md` exists with the sections '## Top 10', '## Findings by area', '## Patterns', '## LOW findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
