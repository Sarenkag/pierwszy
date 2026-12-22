# Task pb06 (Grzegorz 22/12/2026: "Jak masz jeszcze jakąś większą paczkę, to włączaj"; review report docs/audyt/przeglad-0712): two file header comments say the opposite of what the code does (findings 1.4 and 1.12)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/vantify-sync.js`
- `moduly/wysylka/wysylka.js`

## Change / create
- `app/www/vantify-sync.js`
- `moduly/wysylka/wysylka.js`

## Background
Comments only, no code. `vantify-sync.js` line 3 says the app does not know the login or password, but lines 10-13 of the same file describe the app giving the saved login and password to the Vantify window when the login expired. `wysylka.js` line 3 says that without Google login inspections send through "Udostępnij", but that path was removed on 25/11/2026 (see the comment near line 271 of the same file).

## What to do
- `vantify-sync.js` line 3: replace `apka nie zna loginu ani hasła (PROD-035).` with `gdy logowanie wygaśnie, apka podaje zapisany w Ustawieniach login i hasło (opis niżej).`. Keep the rest of the line.
- `wysylka.js` line 3: replace `Bez logowania Google w apce nic nie robi (wtedy inspekcje wysyłają przez „Udostępnij”).` with `Bez logowania Google w apce nic nie wysyła (jedna droga wysyłki, bez „Udostępnij”, Grzegorz 25/11/2026).`.
- No other change. No test is needed: no behaviour changes.

- Do not change any other file. Do not change how anything looks.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- Only these two comment lines differ from before.
