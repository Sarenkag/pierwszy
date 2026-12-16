# WYNIK spr01 — sprawdzenie 10 napraw (nap001–nap011), Grzegorz 16/12/2026

- nap001 — inspekcje/i-zdjecia.js:9,32,56,65 — FIXED — diff zwalnia `pendingPh` w obu gałęziach (sukces i błąd) obu łańcuchów, więc licznik nie zostaje > 0 i nie blokuje Wyślij/Update na zawsze.
- nap003 — app/www/questions-store.js:9 — FIXED — odczyt przechodzi teraz przez `b.read` zamiast `b.update`, czyli niczego nie zapisuje i nie zgłasza synchronizacji na Dysk.
- nap004 — app/www/vantify-auto.js:18-19 — BEHAVIOUR CHANGE — znacznik `st.at` zapisuje się dopiero po potwierdzonej synchronizacji (nieudany start nie spala okna 4 h), ale przy błędzie kolejne wyjście z apki od razu startuje nową synchronizację bez odstępu (wcześniej okno 4 h).
- nap005 — moduly/raporty/raporty.js:134 — FIXED — diff to tylko test (kolejka jedzie dalej mimo raportu bez PDF), a sam problem zniknął wcześniej: pętla sync robi `failed.push` + `continue` przy braku PDF (linia 137), raport bez PDF nie przerywa wysyłki.
- nap006 — moduly/raporty/przegladarka.js:114 — BEHAVIOUR CHANGE — brak PDF nie trafia już do kolejki jako 0-bajtowy plik i nie pokazuje „W kolejce” (jawny komunikat „Nie wysłano”), normalna ścieżka bez zmian.
- nap007 — moduly/synchronizacja/README.md:80-82 — FIXED — test `scal-wygrywa.test.cjs` dla `scal`/`wygrywa` istnieje i README opisuje stan zgodny z kodem; sam test powstał w zadaniu zab02, a diff nap007 poprawił tylko dokument.
- nap008 — app/www/home.js:51,66 — BEHAVIOUR CHANGE — po nieudanym odczycie kafelki MB, licznik zdjęć i otwartych zadań pokazują jawne „brak odczytu, liczba nieznana” zamiast trzymać starą liczbę.
- nap009 — tools/bot-vantify/bot.js:118-126 — FIXED — nieoczekiwany błąd zapisuje stan przez `zapisz()` przed ponownym rzuceniem, więc zapamiętany Job Sheet nie ginie i ponowna próba nie zostawia luźnego pliku.
- nap009 — tools/bot-vantify/bot.js:75-83,110 — FIXED — wysłany Job Sheet zapisuje się w `z.wyslane` i ponowny przebieg domyka zlecenie tym samym plikiem zamiast wysyłać go drugi raz.
- nap009 — tools/bot-vantify/bot.js:30 — FIXED — filtr typu dokumentu budowany jest z `JOB_SHEET` (`DT_JOB_SHEET = new RegExp(JOB_SHEET + "$")`), bez zaszytej kopii `/documenttypes/1`.
- nap010 — moduly/zdjecia/zdjecia.js:305 — BEHAVIOUR CHANGE — nieudane kasowanie osieroconego pliku nie jest już połykane: błąd wychodzi po parze, `lastSync` nie zapisuje się, a plik czeka na ponowne kasowanie w następnej synchronizacji (`orphanRetry`).
- nap011 — app/www/reactive-vantify.js:385-386 vs :415 — BEHAVIOUR CHANGE — dzwonek i kolejka liczą ten sam zbiór przez `zebranie`, więc szkic z `jobId` po terminie pokazuje się w dzwonku (wcześniej `licz` pomijał takie szkice i liczba się różniła).

FIXED: 6, PARTLY: 0, NOT FIXED: 0, BEHAVIOUR CHANGE: 6 (13 findingów łącznie; nap005 i nap007 FIXED bez zmian kodu — problem zniknął wcześniej / test powstał w innym zadaniu).