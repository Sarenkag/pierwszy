# Task zl01 (Grzegorz 15/12/2026: switch on the checks after the fixes): the language check also reads Java and Kotlin

Needs zs01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`
- `app/scripts/check-lang.js`

## Change / create
- `app/scripts/check-lang.js`

## What to do
- This is item 10 of `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`. Task zj01 gave the native texts an English pair or an `i18n-ok` comment.
- Extend the file walk in `app/scripts/check-lang.js` so it also reads `.java` and `.kt` files under `app/android/app/src/main/java`.
- For those files report a string literal in double quotes with a Polish letter "ą ć ę ł ń ó ś ź ż" outside a comment, unless the same line has `i18n-ok` or the same line also picks the language (contains `"pl"` or `getLanguage()`).
- Keep every existing check and message as it is. Keep the existing exception comment `i18n-ok` as the single exception place.
- Add one line to the comment at the top of the file that says native files are checked too.

## Done when
- Run before finishing: `node app/scripts/check-lang.js` (passes) and `npm --prefix app test` (all app tests pass).
