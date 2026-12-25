# Quality Gate OEST – etap 2

Automatyczna bramka jakości według `docs/QUALITY.md` (G0–G2). Workflow: `.github/workflows/quality-gate.yml`, status do wymagania na `main`: **Quality Gate**.

| Bramka | Co sprawdza | Plik |
|---|---|---|
| G0 | PL/EN (`app/scripts/check-lang.js`), wszystkie `app/tests/*.test.cjs` (każdy plik osobno) | `run-gate.cjs --part lang / node` |
| G1 | zależności modułów i kolejność `<script>` w zbudowanej paczce (`app/www`), baseline zastanych naruszeń | `check-architecture.cjs`, `baselines/architecture.json` |
| G1 | ochrona kryteriów: lista testów, wyjątki i baseline mogą tylko maleć; usunięcie pliku testu = FAIL | `check-ratchet.cjs`, `required-tests.json` |
| G1 | testy samej bramki – dowód, że kontrole łapią błędy | `tests/gate.test.cjs` |
| G2 | testy przeglądarkowe – dziś brak: `required-tests.json` ma `"browser": []`, a w `app/tests` nie ma żadnego `*-ui-check.cjs`, więc `run-gate.cjs --part browser` nie znajduje żadnego testu; pusta część G2 jest w podsumowaniu jawnie raportowana jako NOT RUN, nigdy jako PASS | `run-gate.cjs --part browser` – pusta lista; `summarize.cjs` – NOT RUN |

### Zasady modułów (09/11/2026)

- `app/tests/moduly-zasady.test.cjs` (G0) – `moduly/wysylka`: każda wysyłka najpierw `OESTGoogle.ready`, w tle bez połączenia nic nie wychodzi i nie ma okna logowania, błąd/brak sieci/anulowanie/brak konta = nie „wysłany”, niepewny wynik i raport przerwany w trakcie nie wychodzą drugi raz same, Wyślij nic nie kasuje (raport i PDF zostają, cudze raporty nietknięte, zero `delete`). Połączenie Google: `ready()` bez okna i wyjątku, w tle bez internetu/zgody zero zapytań. Jeden moduł na funkcję (kod): aparat tylko przez `OESTAparat.take`, zgody/tokeny/API Google tylko w `settings-google.js`, maile tylko przez `OESTSender`.

## Wyniki

Każdy test dostaje jeden z wyników: **PASS**, **FAIL**, **SKIPPED**, **NOT RUN**. Tylko PASS jest sukcesem.

- `node --test` z pominiętym (`skip`/`todo`) przypadkiem → SKIPPED.
- brak pliku z listy, brak podsumowania, kod 0 bez zdania „… PASS” testu → NOT RUN.
- DB, Isolators, podwykonawcy – tylko spis stanu w `inwentaryzacja-ppm.md`, bez wymagań raportu (decyzja 07/11/2026).
- test spoza `required-tests.json` też jest uruchamiany (z prośbą o dopisanie do listy).
- job, który nie dał wyników → NOT RUN w podsumowaniu.

Podsumowanie (tabela) jest w zakładce Summary uruchomienia, a pliki JSON w artefaktach `quality-g0/g1/g2`.

## Lokalnie

```bash
cd app && npm ci && npm run copy-web && cd ..
cd quality && npm ci && cd ..
node quality/run-gate.cjs --part lang
node quality/run-gate.cjs --part node
node quality/check-architecture.cjs
node quality/check-ratchet.cjs --base origin/main
node --test quality/tests/*.test.cjs
```

## Wydanie APK (wariant A, 07/11/2026)

`testy-po-zadaniu.yml` na push gałęzi kolejki (`claude/project-thread-ahbfgc`): cały Quality Gate (`workflow_call`) po każdym zadaniu, bez wydania.

`android.yml` na push do `main`: job `gate` wywołuje cały Quality Gate (`workflow_call`) na tym samym SHA, job `apk` buduje jak dotąd,
a job `release` (jedyny z `contents: write`) publikuje APK w Releases tylko gdy `gate` = success i SHA APK = SHA bramki. W PR APK powstaje jako artefakt, bez wydania.

## Wybór testów według wpływu zmian (krok 2, 07/11/2026) – tryb „tylko raport”

`quality/wplyw.cjs` (krok G1) porównuje PR ze wspólnym przodkiem `main` i dla każdego zmienionego pliku ustala, które strony apki go wczytują
(`<script>`, `<link>`, `<img>` w zbudowanej paczce `app/www`), a stąd – które testy przeglądarkowe (G2) są potrzebne. Mapa `quality/wplyw.json`
przypisuje tylko testy do stron; zależności plików wynikają z samych stron, nie z ręcznej listy.

**Dziś G2 nie ma żadnego testu** (`required-tests.json`: `"browser": []`, w `app/tests` brak `*-ui-check.cjs`), więc nie ma czego wybierać ani
pomijać, a podsumowanie Quality Gate raportuje część G2 jako NOT RUN. Przy testach przeglądarkowych nic nie jest pomijane: G2 uruchamia
wszystkie testy, a podsumowanie pokazuje: zmienione pliki z klasą, każdy test z wynikiem i informacją „uruchomiony / POMINIĘTY (wpływ)” z powodem,
czas, który dałoby się oszczędzić, oraz kontrolę mapy: run-gate (`--slad`) zapisuje pliki, które każdy test faktycznie wczytał
(`quality/wplyw-slad.cjs`), i porównuje je z mapą. Rozbieżność = poprawka mapy, zanim pomijanie zostanie włączone.

Pełna regresja (bez wyjątków): push na `main`, `merge_group`, wywołanie z Android APK (wydanie), ręczne uruchomienie; zmiana bramki
(`quality/**`, workflow, `package*.json`, `app/scripts/**`, AGENTS/CLAUDE/QUALITY); plik spoza reguł; plik apki, którego żadna strona nie wczytuje;
usunięty lub przeniesiony plik apki; test przeglądarkowy bez wpisu w mapie; błąd analizy. Testy Node (G0) i G1 zawsze w całości.
Nie ma etykiety, argumentu ani zmiennej, która oznacza zmianę jako bezpieczną. Ratchet blokuje zawężenie mapy i zmianę trybu.

## Zmiany kryteriów

`required-tests.json`, `allowedSkips` i `baselines/*.json` mogą tylko maleć/zaostrzać się. Dodanie wyjątku lub usunięcie testu daje FAIL w PR – przejść może tylko świadomą decyzją właściciela (scalenie z pominięciem reguły jako administrator). Ochronę `main` włącza właściciel skryptem `ochrona-main.sh` (domyślnie tylko podgląd).
