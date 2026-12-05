# Synchronizacja telefon ↔ tablet (`moduly/synchronizacja`)

Jedno miejsce synchronizacji danych apki między urządzeniami tego samego konta Google, przez **Dysk Google użytkownika**
(Grzegorz 05/12/2026: „nie chcę Cloud… niech moja apka trzyma na moim dysku Google'a”, „synchronizuj”). Bez innej chmury.

## Jak działa

- Dysk: folder apki **„OEST – dane”** (tworzy go apka; zakres `drive.file`, bez nowych uprawnień), w nim jeden plik JSON
  na magazyn (`reactive.json`, `notatki.json`, …) i podfolder **„pliki”** na nagrania i pliki zleceń.
- Każdy rekord ma czas ostatniej zmiany. Czas trzyma moduł (baza `oest-synchronizacja` w telefonie: odcisk i czas każdego
  rekordu), a nie dane właściciela – właściciel tylko zgłasza zapis (`zmiana(nazwa)`), więc kształt danych się nie zmienia.
- Kiedy: start apki, powrót do apki, powrót sieci, po każdym zapisie (2 s ciszy). Bez sieci albo bez pozwolenia Dysku:
  nic się nie dzieje, zmiany czekają. Zawsze w tle (`OESTGoogle.background`, cichy token) – nigdy okno logowania.
- Konflikty: wygrywa nowsza zmiana rekordu. Ten sam czas (dane sprzed pierwszej synchronizacji) → pełniejsza wersja.
  Notatki, zdjęcia, wpisy i zlecenia to osobne rekordy (po id), więc z dwóch urządzeń się sumują. Usunięcie jedzie jako
  znacznik i nie kasuje cudzej nowszej zmiany. Pliki (nagrania) wysyłane raz, pobierane, gdy ich brak; z Dysku nic nie znika.
- Ustawienia → Konto: „Synchronizacja: dd/mm/rrrr gg:mm” (czas ostatniej udanej synchronizacji, zdarzenie `oest:synchronizacja`).

## Co jedzie, a co zostaje w telefonie

| Magazyn (nazwa) | Właściciel | Uwagi |
|---|---|---|
| `reactive`, `reactive-media` | `app/www/reactive-store.js` | zmiany, zlecenia, wpisy, archiwa, szkice; pliki zleceń jako osobne pliki |
| `reactive-kreator` | `app/www/reactive.js` | najczęstsze i własne pozycje kreatora |
| `inspekcje` | `moduly/wysylka` (kv) | szkice, szablon, stan strony; **kolejka raportów zostaje w telefonie** |
| `inspekcje-pamiec` | `inspekcje/i-rdzen.js` (`insp.*`) | bez adresu i klucza skryptu Google |
| `vantify-klocek` | `inspekcje/vantify-klocek.js` | stan zleceń Vantify z klocków |
| `ppm` | `app/www/ppm.js` | terminy, zakończone okresy, etapy, „Nie rozpoczęta”, ⚙ |
| `zdjecia`, `zdjecia-ustawienia` | `moduly/zdjecia` | rekord bez pliku; plik pobierany raz z kopii w folderze OEST (driveId); usunięcie z innego urządzenia nie kasuje jedynej kopii pliku; ustawienia bez folderu i czasu wysyłki |
| `notatki` | `moduly/notatki` | notatki + nagrania |
| `raporty` | `moduly/raporty` | wpis raportu, który był już na Dysku, bez plików (otwiera się z Dysku); niewysłana poprawka nie jest zastępowana |
| `pytania`, `power-trace`, `klucze` | `questions-store.js`, `powertrace-store.js`, `keys-store.js` | po id elementów |
| `ustawienia` | `app/www/settings-store.js` | bez konta, licznika zmian, starego profilu, kalendarza telefonu (id, konto) i modeli AI |

Nigdy: logowanie i konto Google, tokeny (`oest.account`, `oest.gsess`), hasła i logowanie Vantify, modele Gemma/Parakeet,
kolejka wysyłki raportów, rzeczy jednego urządzenia (język sesji, pamięć podręczna grafiku, filtry ekranów).
`moduly/wiedza` nie jest wczytywany przez żadną stronę – nie ma czego synchronizować.

## API

```js
OESTSynchronizacja.configure({ google: () => OESTGoogle })   // app/www/module-adapters.js
OESTSynchronizacja.zarejestruj(nazwa, { odczyt, zapis, pliki?, uzupelnij? })
//   odczyt() → { id: wartość }   zapis({ id: wartość|null }) → przyjęte id (opcjonalnie)
//   pliki: { lista(), potrzebne(), czytaj(id), zapisz(id, blob) }   uzupelnij(pobierz(idNaDysku))
OESTSynchronizacja.dokument(nazwa, { czytaj, zmien, tablice, mapy, pomin, pominPola }) // magazyn „jeden dokument na konto”
OESTSynchronizacja.zmiana(nazwa)   // właściciel: zapis zatwierdzony
OESTSynchronizacja.teraz()         // wszystkie magazyny teraz
OESTSynchronizacja.ostatnia()      // ISO czasu ostatniej udanej synchronizacji ('' = jeszcze nie)
OESTSynchronizacja.blad(), wczytaj(), magazyny()
```

Właściciel sięga po moduł jako zależność opcjonalną (`globalThis.OESTSynchronizacja` / `w.OESTSynchronizacja` ze sprawdzeniem):
strona bez modułu działa jak dotąd.

## Zależności

`moduly/narzedzia` (baza, base64, skrót, sieć, kolejka), `moduly/konto` (adres konta), Dysk przez `OESTGoogle`
(`app/www/settings-google.js`, wstrzyknięty w `module-adapters.js`). Strona: `<script src="moduly/synchronizacja/synchronizacja.js">`
po `moduly/narzedzia` i `moduly/konto`, przed magazynami (inspekcje: `../moduly/…`).

## Testy i ograniczenia

- Czyste funkcje (`scal`, `roznice`, `rozloz`, `zloz`, `wygrywa`, `koduj`, `dekoduj`) są eksportowane do testów; testu
  automatycznego jeszcze nie ma.
- Niesprawdzone na urządzeniach: Pixel 8 Pro + tablet (to sprawdza Grzegorz). Założenie do sprawdzenia: zakres `drive.file`
  pozwala drugiemu urządzeniu tej samej apki widzieć pliki utworzone przez pierwsze.
- Otwarty ekran widzi dane z drugiego urządzenia po ponownym wejściu (wyjątek: Pytania wczytują się od razu).
