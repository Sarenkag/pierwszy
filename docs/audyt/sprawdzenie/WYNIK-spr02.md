# WYNIK spr02 — sprawdzenie 10 napraw (nap012–nap023), Grzegorz 16/12/2026

- nap012 — moduly/szkielet/src/czesci/pytania.js:12 — FIXED — mianownik licznika nie pomija już pytań bez odpowiedzi (`x &&` usunięte z filtra), więc badge pokazuje np. „2/4 OK" zamiast „2/2 OK"; test pominięty zgodnie z zasadą (plik ESM, node go nie załaduje).
- nap015 — app/www/questions-ui.js:86 — FIXED — `ruch` przerywa wcześnie gdy brak wpisu (`if(!entry)return`), test potwierdza, że pytanie poza wyborem nic nie zmienia.
- nap015 — app/www/questions-ui.js:44 — BEHAVIOUR CHANGE — nowe pytanie bierze `source` z właściciela konta (`OESTSettings.get().owner`, spust. puste), czyli przy normalnej pracy widać teraz inne źródło niż sztywne „Grzegorz".
- nap015 — app/www/questions-ui.js:50 — FIXED — nowy dział dostaje `order = max+1` zamiast `sections.length`, więc po usunięciu działu nie koliduje z istniejącą kolejnością; edycja zachowuje dotychczasowy order.
- nap015 — app/www/questions-ui.js:71 — FIXED — diff celowo zostawia to bez zmian: przyczyna PARTLY mówi, że pusta lista jest nieosiągalna (ppm.js:141 statyczne 78 zadań, nikt nie nadpisuje `OEST_PPM`), więc nie ma realnego problemu do usunięcia.
- nap016 — ModelPlugin.kt:158,196,229 — FIXED — wszystkie trzy wywołania modelu idą przez `withDeadline` z limitem 10 min, więc zawieszone wywołanie kończy się błędem `MODEL_TIMEOUT`, a `finally` zamyka usługę.
- nap016 — ModelPlugin.kt:99-100 — FIXED — `status()` dokłada jawny powód `pausedReason:"WAITING_FOR_WIFI"` dla STATUS_PENDING (pobór tylko po Wi-Fi, jeszcze nie ruszył).
- nap016 — ModelPlugin.kt:141 — NOT FIXED — diff nie rusza dekodowania zdjęcia (`Base64.decode` i `jpeg` bez zmian), limit rozmiaru nadal działa po pełnym dekodowaniu.
- nap017 — VantifyPlugin.java:184 — FIXED — wynik ≥ 4M znaków dostaje jawny błąd `too-big` przez `finish`, zamiast zniknąć bez finish i bez reject.
- nap017 — VantifyPlugin.java:180 — FIXED — bufor części ma jedną granicę `RESULT_LIMIT` 4M zamiast 32M, więc flaga `too-big` działa spójnie dla całości i części.
- nap018 — LibreOfficePlugin.java:55 — FIXED — `doc.destroy()` przeniesione do `finally`, więc dokument nie wycieka przy nieudanym saveAs/odczycie PDF.
- nap018 — LibreOfficePlugin.java:50 — PARTLY — limit długości przed `Base64.decode` dodany tylko w LibreOfficePlugin (`MAX_DOCX_B64`, oznaczony jako sample); VantifyPlugin:52, ReportSharePlugin:93 i VantifyApi:114 wskazane w findingu nie mają zmian w tym diffie.
- nap018 — LibreOfficePlugin.java:76 — FIXED — po oznaczeniu bieżącej wersji usuwane są starsze markery `lok-unpacked-*`, więc nie akumulują się przy każdej aktualizacji.
- nap019 — ReportSharePlugin.java:27 — FIXED — nieprawidłowy odbiorca odrzuca całe wywołanie z `SHARE_INPUT`, zamiast być cicho pomijanym i wysyłać intent do reszty.
- nap019 — ReportSharePlugin.java:78 — FIXED — kasowanie plików podglądu respektuje regułę 24 h (`PRZECHOWANIE_PLIKU_MS`), zamiast usuwać wszystko bezwarunkowo.
- nap020 — PhotoScale.java:5 — PARTLY — fałszywa wzmianka o teście `aparat-java.test.cjs` usunięta z komentarza PhotoScale.java, ale druga wskazana lokalizacja (app/scripts/teksty.js:6) nie jest objęta tym diffem.
- nap021 — app/www/calendar-sync.js:11,15,29 — FIXED — `read()` łapie uszkodzony JSON i zwraca pusty stan z jawnym `CALENDAR_STORAGE_CORRUPT`, więc sync i odczyt grafiku nie są zablokowane na zawsze; trzy testy potwierdzają.
- nap022 — app/www/keys.js:25 — PARTLY — catch w `open()` ma teraz strażnika ticket/owner (stary widok nie zostaje nadpisany), ale powertrace.js:15 wskazany w findingu nie ma zmian w tym diffie.
- nap022 — app/www/keys.js:29 — NOT FIXED — diff nie zmienia ścieżki importu (import handler z `file.text()` czytający cały plik na głównym wątku to kontekst, nie zmiana), a powertrace.js:31 też bez zmian.
- nap022 — app/www/keys.js:51 — FIXED — `cancelExport` wołane tylko gdy export się nie powiódł (`finished`), więc zakończony eksport nie jest raportowany jako nieudany.
- nap023 — app/www/ppm.js:450,523 — FIXED — zapisy map PPM idą przez `write()`, które odmowę zapisu zgłasza jawnym błędem `STORAGE_WRITE` (teksty PL/EN z bledy) zamiast gubić etap i terminy po cichu; testy potwierdzają.

FIXED: 15, PARTLY: 3, NOT FIXED: 2, BEHAVIOUR CHANGE: 1 (21 findingów łącznie; nap012.diff zawiera też pliki .diff innych zadań — to artefakt generowania diffa przez kolejkę, jedyną zmianą kodu w nim jest pytania.js; PARTLY/NOT FIXED w nap018/nap020/nap022 dotyczą wskazanych w findingach lokalizacji w powertrace.js, teksty.js, VantifyApi.java, ModelPlugin.kt:141, których diffy tych zadań nie ruszyły).