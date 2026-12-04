# Model tekstowy na telefonie (`moduly/model`)

Mały model językowy w apce (Gemma 4 **E4B** domyślnie, **E2B** do wyboru w Ustawieniach → AI) przez LiteRT-LM. To nie jest Gemini Nano ani chmura.

**Jeden plik na telefonie (Grzegorz 25/11/2026):** apka czyta model z folderu **Modele** w pamięci telefonu (`/sdcard/Modele/gemma-4-E4B-it.litertlm`), na miejscu, bez kopiowania. Wymaga zgody Androida „Dostęp do wszystkich plików” (przycisk „Zezwól” w Ustawienia → AI). Gdy pliku tam nie ma, apka może go pobrać raz, tylko przez Wi‑Fi, do swojego katalogu (2,6 / 3,7 GB). Pliku z folderu Modele apka nie usuwa. Edge Gallery robi własne kopie modeli, więc nie dzieli z nią pliku.

Funkcje:
- `OESTModel.agent(id, tekst albo [notatki], { context?, reference? })` → tekst do jednego pola. **Agent na każde pole (Grzegorz 26/11/2026):** wspólne zasady `COMMON` + własna instrukcja z `OESTModel.AGENTS` + słownik pojęć. Agenci:
  - `summary` – Summary w Vantify: krótki tytuł, maks. 10 słów, bez kropki;
  - `description` – Description w Vantify: co jest nie tak / co zrobić, 1–3 zdania;
  - `opis` – Job Sheet, opis pracy: wszystkie notatki (pisane i głosowe) w JEDEN tekst; punktory „- ” przy kilku czynnościach;
  - `czesci` – Części: lista bez zmian w ilościach i kodach; punktory przy kilku;
  - `glos` – Notatka głosowa (tekst z rozpoznawania mowy): 1–2 zdania, bez „eee”, powtórzeń i urwanych początków, wszystkie fakty zostają (Grzegorz 30/11/2026);
  - `uwaga` – Uwaga w inspekcji: 1–2 zdania albo jeden akapit z kilku notatek;
  - `rekomendacja` – tylko zalecenia, które poda inżynier; punktory przy kilku.
  Agent pracuje **tylko na oryginale Grzegorza** podanym w wywołaniu – nigdy na wyniku innego agenta ani swoim wcześniejszym. `context` (np. nazwa inspekcji) tylko do doboru słownictwa; `reference` – polski oryginał pomocniczo.
- `OESTModel.opiszZdjecie(tytuł zlecenia, zdjęcie base64)` → **opis zdjęcia (Grzegorz 28/11/2026)**, agent `zdjecie` (rola inżyniera + własna instrukcja + słownik): krokami – 1 przedmiot (wg tytułu), 2 opis, 3 usterki przedmiotu, 4 usterki otoczenia – i na końcu podsumowanie. Tytuł najpierw idzie przez `translate()` na angielski, a odpowiedź jest tylko po angielsku (30/11/2026). Tytuł tylko mówi, na co patrzeć; usterka z tytułu, której nie widać, ma być nazwana wprost. Klocek do testu: Ustawienia → AI → „Opis zdjęcia” (`OpisZdjecia.vue`). Wtyczka zmniejsza zdjęcie do 1024 px (z obrotem z EXIF).
- `OESTModel.czytajKartke(opis kartki, zdjęcie base64)` → **odczyt kartki (Grzegorz 04/12/2026, Water Feature)**, agent `kartka` (rola inżyniera + własna instrukcja): przepisuje ręcznie wypełnioną tabelę do JSON; opis kolumn, wierszy i dozwolonych odpowiedzi daje rodzaj inspekcji (`OESTFlush.promptKartki`). Niepewne = pusty napis. Odpowiedź zawsze sprawdza apka (`OESTFlush.kartka`) i pokazuje do poprawy przed zapisem. Zdjęcie idzie przez wtyczkę jak przy opisie zdjęcia (dłuższy bok 1024 px).
- `OESTModel.translate(tekst, kontekst?)` → wierne tłumaczenie PL → EN w tej samej formie (krótkie pola, np. pomieszczenie); nie jest agentem pola.
- `OESTModel.missingNumbers(wejście, wynik)` → liczby, których brakuje w wyniku (ostrzeżenie).

Zasady (`COMMON` + instrukcja agenta, podgląd w Ustawienia → AI; doklejany jest **słownik pojęć** z Ustawienia → AI – `ai.glossary` w OESTSettings: termin PL, tłumaczenie EN, znaczenie; dopisuje go Grzegorz): bez nowych faktów, przyczyn i opinii; liczby, jednostki, kody i nazwy bez zmian. Słownik to polecenie dla modelu, nie mechaniczna podmiana; ML Kit (gdy modelu brak) go nie zna. **Wynik to zawsze propozycja** – Grzegorz akceptuje albo poprawia. Bez modelu apka działa jak dotąd.

Android: wtyczka `OESTModel` (`ModelPlugin.kt`): `status/download/remove/allowFiles/generate/chat/chatReset/preload/unload`; `generate` przyjmuje opcjonalne `image` (base64). Jedno zadanie naraz, CPU (tekst i obraz), silnik ładowany przy otwarciu OEST i zwalniany przy wyjściu z apki. Wymaga Androida 12+.

Strona: `<script src="moduly/model/model.js"></script>` (inspekcje: `../moduly/model/model.js`).
