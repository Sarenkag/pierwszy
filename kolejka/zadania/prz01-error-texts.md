# Task prz01 (Grzegorz 19/12/2026: "dla qwena do kolejki"; code review 07/12/2026, report 4 point 4): add the missing sentences to the error dictionary

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/bledy/bledy.js`
- `app/tests/nap023.test.cjs`
- `quality/required-tests.json`

## Change / create
- `moduly/bledy/bledy.js`
- `app/tests/prz01.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
The dictionary `D` in `moduly/bledy/bledy.js` turns an error code into a sentence, as `CODE: ['Polish', 'English']`. The codes below are thrown in the app and have no entry, so the person sees the general sentence with a raw code.

## What to do
- In `moduly/bledy/bledy.js` add these entries to `D`, in the groups they belong to, with exactly these texts:
  - `WEATHER_HTTP: ['Serwer pogody nie odpowiedział. Spróbuj później.', 'The weather server did not respond. Try again later.'],`
  - `WEATHER_DATA: ['Serwer pogody przysłał niepełne dane.', 'The weather server sent incomplete data.'],`
  - `VANTIFY_SENT: ['To zlecenie jest już w Vantify albo czeka na wysłanie, więc nie można go usunąć.', 'This job is already in Vantify or waiting to be sent, so it cannot be deleted.'],`
  - `SILENT_TIMEOUT: ['Google nie odpowiedziało na czas. Spróbuj ponownie.', 'Google did not respond in time. Try again.'],`
  - `FILE_PROPS: ['Nieprawidłowy opis pliku na Dysku.', 'Invalid Drive file details.'],`
  - `MODEL_AGENT: ['Nieznane zadanie dla modelu AI.', 'Unknown AI model task.'],`
  - `COPY_UNAVAILABLE: ['Ten telefon nie pozwala skopiować tekstu.', 'This phone does not allow copying the text.'],`
  - `NEWS_RSS: ['Nie udało się odczytać wiadomości z tego źródła.', 'Could not read news from this source.'],`
  - `NEWS_HTTP: ['Źródło wiadomości nie odpowiedziało. Spróbuj później.', 'The news source did not respond. Try again later.'],`
  - `REPORT_NAME: ['Raport nie ma nazwy.', 'The report has no name.'],`
  - `REPORT_UPLOAD: ['Nie udało się zapisać raportu na Dysku. Spróbuj ponownie.', 'Could not save the report to Drive. Try again.'],`
  - `REPORT_DRIVE: ['Dysk Google nie jest podłączony do raportów.', 'Google Drive is not connected to reports.'],`
  - `REPORT_DATA: ['Dane raportu są niepełne albo uszkodzone.', 'The report data is incomplete or damaged.'],`
  - `REPORT_TEMPLATE_MIDDLE: ['Środek wzoru raportu zawiera zdjęcia albo odnośniki, a nie może.', 'The middle of the report template contains photos or links, which is not allowed.'],`
  - `REPORT_TEMPLATE_FRAME: ['Wzór raportu ma nieprawidłowy układ.', 'The report template has an invalid structure.'],`
  - `SYNC_ADAPTER: ['Błąd aplikacji: nieprawidłowe dane do synchronizacji.', 'App error: invalid data for sync.'],`
  - `NO_WORKER: ['Ten telefon nie może teraz przetworzyć zdjęcia.', 'This phone cannot process the photo right now.'],`
  - `FLUSH_ZONE: ['Lista kranów w tej strefie jest nieprawidłowa.', 'The tap list for this zone is invalid.'],`
  - `PHOTO_MISSING: ['Brakuje pliku zdjęcia.', 'The photo file is missing.'],`
- Do not change or remove any existing entry and do not change the function `text`.
- Create `app/tests/prz01.test.cjs` with `node:test` and `node:assert/strict`. Require `moduly/bledy/bledy.js` the same way `app/tests/nap023.test.cjs` does. The test holds the list of the 19 codes above. For each code, `Bledy.text(Error(code), 'pl')` and `Bledy.text(Error(code), 'en')` must not contain the code and must differ from each other. This test fails without the new entries.
- Add `app/tests/prz01.test.cjs` to `quality/required-tests.json` in the same form as the other entries. `app/tests/nap023.test.cjs` stays as it is and green.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/prz01.test.cjs` passes.
