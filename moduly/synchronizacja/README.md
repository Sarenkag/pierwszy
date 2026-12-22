# Synchronizacja telefon ↔ tablet (`moduly/synchronizacja`)

Jedno miejsce synchronizacji danych apki między urządzeniami tego samego konta Google, przez **Dysk Google użytkownika**
(Grzegorz 05/12/2026: „nie chcę Cloud… niech moja apka trzyma na moim dysku Google'a”, „synchronizuj”). Bez innej chmury.

## Jak działa

- Dysk: folder **„OEST App/Backup”** — ścieżkę i foldery daje `moduly/dysk/dysk.js` (zakres `drive.file`, bez nowych
  uprawnień), w nim magazyn w 16 plikach JSON `<magazyn>.NN.json` (`reactive.00.json`, `notatki.03.json`, …) i podfolder
  **„pliki”** na nagrania i pliki zleceń. Uszkodzony plik magazynu (nie jest poprawnym JSON) nie jest nadpisany: zostaje
  na Dysku pod nazwą `<magazyn>.uszkodzony-rrrr-mm-dd.json`, a nowy plik magazynu zapisuje się pod zwykłą nazwą; z Dysku
  nic nie znika. Dawny jeden plik `<magazyn>.json` jest wczytywany tylko raz, rozkładany na części i usuwany, gdy od
  odczytu nikt go nie zmienił.
- Każdy rekord ma czas ostatniej zmiany. Czas trzyma moduł (baza `oest-synchronizacja` w telefonie: odcisk i czas każdego
  rekordu), a nie dane właściciela – właściciel tylko zgłasza zapis (`zmiana(nazwa)`), więc kształt danych się nie zmienia.
- Kiedy: start apki, powrót do apki, powrót sieci, po każdym zapisie (2 s ciszy), wyjście z apki (zaległe zmiany od razu,
  bez czekania na ciszę). Bez sieci albo bez pozwolenia Dysku: nic się nie dzieje, zmiany czekają. Zawsze w tle
  (`OESTGoogle.background`, cichy token) – nigdy okno logowania.
- Oszczędnie: najpierw lista folderu z czasem zmiany i sumą kontrolną plików; pobierana i wysyłana tylko część magazynu,
  która się zmieniła od ostatniej synchronizacji (znaki i treści części pamiętane w bazie `oest-synchronizacja`). Bez
  zmian = tylko lista.
- Bezpieczniki (Grzegorz 05/12/2026): plik leci raz (przed wysłaniem szukamy pliku z tym znacznikiem na Dysku, id zapisane
  w indeksie magazynu); najmniej 30 s między synchronizacjami (wcześniejsza prośba czeka do końca odstępu); dzienny limit
  200 MB ruchu **tylko na sieci taryfowej** – dane komórkowe i Wi-Fi oznaczone przez Androida jako taryfowa, na zwykłym
  Wi-Fi bez limitu (Grzegorz 18/12/2026: „Chcę je zwiększyć do 200"); bajty danych liczą się na każdej sieci: wysłane
  i pobrane z Dysku, także zdjęcia pobierane przez tablet dla siebie (`uzupelnij`; Grzegorz 17/12/2026: tablet na Wi-Fi
  z limitem danych); licznik w bazie `oest-synchronizacja`, od zera o północy czasu telefonu – po przekroczeniu stop do
  jutra (czerwona lampka tylko na sieci taryfowej). Pauza przy 5% wolnego miejsca na urządzeniu: gdy wolne miejsce
  spadnie do 5% całości (albo pobranie je tam sprowadzi), synchronizacja czeka z powodem „miejsce" i sama wraca, gdy
  miejsca jest znowu więcej – każdy przebieg czyta stan urządzenia na świeżo (`OESTUrzadzenie.stan()`; deps `urzadzenie`;
  brak pluginu = limit bez kontroli miejsca). Przed synchronizacją szacunek: `szacunek()` zwraca `{ pobrac, wyslac }`
  w bajtach – ile Dysk ma do ściągnięcia (pliki magazynów zmienione od ostatniego razu) i wysłać (ostatnie wysłane
  dokumenty magazynów ze zmianą niewysłaną); gdy listy Dysku nie da się odczytać, zostaje poprzedni szacunek.
- Konflikty: wygrywa nowsza zmiana rekordu. Ten sam czas (dane sprzed pierwszej synchronizacji) → pełniejsza wersja.
  Ten sam rekord zmieniony na dwóch urządzeniach jest scalany po polach: pole zmienione tylko po jednej stronie bierze
  tę zmianę, a to samo pole zmienione po obu stronach bierze nowsza zmiana (przegląd 07/12/2026, pkt 1 i 7).
  Notatki, zdjęcia, wpisy i zlecenia to osobne rekordy (po id), więc z dwóch urządzeń się sumują. Usunięcie jedzie jako
  znacznik i nie kasuje cudzej nowszej zmiany. Pliki (nagrania) wysyłane raz, pobierane, gdy ich brak; z Dysku nic nie znika.
- Ustawienia → Konto: „Synchronizacja: dd/mm/rrrr gg:mm” (czas ostatniej udanej synchronizacji).
- Dolny pasek (`moduly/szkielet/src/czesci/PasekWysylki.vue`): kropka „● Dysk” jak „● Dane” – zielona / żółta / czerwona + „Limit synchronizacji na dziś”.
- Zdarzenie `oest:synchronizacja` `{ ostatnia, lampka, szacunek, dane }`: `lampka` = `ok` (wszystko na Dysku) / `czeka`
  (zmiany niewysłane, też bez sieci) / `limit` (dzienny limit, sieć taryfowa) / `miejsce` (pauza przy 5% wolnego miejsca);
  `szacunek` = `{ pobrac, wyslac }` w bajtach (zmiana szacunku też jest ogłaszana); `dane` = magazyny zmienione z innego
  urządzenia – ekrany Vue liczą dane od nowa (szkielet podnosi `wersja`), Reactive (lista), Hand over, Klucze i Power trace
  wczytują się od nowa, gdy nie mają niezapisanych zmian; otwarta karta/formularz zostaje nietknięta.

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
| `pytania` | `questions-store.js` | po id elementów; te same propozycje dodane na obu urządzeniach (różne id) scalane w jedną kopię (`mergeDuplicates` w `questions-core.js`) |
| `power-trace`, `klucze` | `powertrace-store.js`, `keys-store.js` | po id elementów; zdjęcia jako osobne pliki (`plikiOsobno`, id = sha256 treści) |
| `plan-tb` | `app/www/plan-tb.js` | kropki na planie Tower B (gaśnice, urządzenia) – rekord = jedna kropka po id (07/12/2026) |
| `ustawienia` | `app/www/settings-store.js` | bez konta, licznika zmian, starego profilu, kalendarza telefonu (id, konto) i modeli AI |

Nigdy: logowanie i konto Google, tokeny (`oest.account`, `oest.gsess`), hasła i logowanie Vantify, modele Gemma/Parakeet,
kolejka wysyłki raportów, rzeczy jednego urządzenia (język sesji, pamięć podręczna grafiku, filtry ekranów).
`moduly/wiedza` nie jest wczytywany przez żadną stronę – nie ma czego synchronizować.

## API

```js
OESTSynchronizacja.configure({ google: () => OESTGoogle })   // app/www/module-adapters.js
OESTSynchronizacja.zarejestruj(nazwa, { odczyt, zapis, pliki?, uzupelnij? })
//   odczyt() → { id: wartość }   zapis({ id: wartość|null }) → przyjęte id (opcjonalnie)
//   pliki: { lista(), potrzebne(), czytaj(id), zapisz(id, blob) }   uzupelnij(pobierz(idNaDysku), szukaj(props)) // szukaj: plik po appProperties, gdy rekord nie ma jeszcze id na Dysku
OESTSynchronizacja.dokument(nazwa, { czytaj, zmien, tablice, mapy, pomin, pominPola, plikiOsobno }) // „jeden dokument na konto”
OESTSynchronizacja.zmiana(nazwa)   // właściciel: zapis zatwierdzony
OESTSynchronizacja.teraz()         // wszystkie magazyny teraz
OESTSynchronizacja.ostatnia()      // ISO czasu ostatniej udanej synchronizacji ('' = jeszcze nie)
OESTSynchronizacja.lampka()        // 'ok' | 'czeka' | 'limit' | 'miejsce'
OESTSynchronizacja.szacunek()      // { pobrac, wyslac } – bajty do pobrania i wysłania w następnej synchronizacji
OESTSynchronizacja.wypchnij()      // zgłoszone zmiany od razu (wyjście z apki)
OESTSynchronizacja.blad(), wczytaj(), magazyny()
```

Właściciel sięga po moduł jako zależność opcjonalną (`globalThis.OESTSynchronizacja` / `w.OESTSynchronizacja` ze sprawdzeniem):
strona bez modułu działa jak dotąd.

## Zależności

`moduly/narzedzia` (baza, base64, skrót, sieć, kolejka), `moduly/konto` (adres konta), ścieżki folderów na Dysku przez
`moduly/dysk` (`OESTDysk.folder`), Dysk przez `OESTGoogle` (`app/www/settings-google.js`, wstrzyknięty w
`module-adapters.js`), stan urządzenia (wolne miejsce, sieć taryfowa) przez `OESTUrzadzenie.stan()` na Androidzie albo
`navigator.connection` w przeglądarce (deps `urzadzenie`; brak = limit bez kontroli miejsca). Strona:
`<script src="moduly/synchronizacja/synchronizacja.js">` po `moduly/narzedzia`, `moduly/konto` i `moduly/dysk`,
przed magazynami (inspekcje: `../moduly/…`).

## Testy i ograniczenia

- `app/tests/synchronizacja.test.cjs`: bezpieczniki – odstęp 30 s (`zaIle`) i limit 200 MB na dzień (`dolicz`, `ponadLimit`),
  limit tylko na sieci taryfowej, pauza przy 5% wolnego miejsca i szacunek (`szacunek`).
- `app/tests/scal-wygrywa.test.cjs`: serce scalania – kto wygrywa konflikt (`wygrywa`) i co wraca do urządzenia (`scal`).
- Pozostałe czyste funkcje (`roznice`, `rozloz`, `zloz`, `koduj`, `dekoduj`, `znakPlikow`) są eksportowane;
  testu automatycznego dla nich nie ma.
- Niesprawdzone na urządzeniach: Pixel 8 Pro + tablet (to sprawdza Grzegorz). Założenie do sprawdzenia: zakres `drive.file`
  pozwala drugiemu urządzeniu tej samej apki widzieć pliki utworzone przez pierwsze.
- Strona inspekcji (stary kod formularza) widzi dane z drugiego urządzenia po ponownym wejściu.
- Wyjście z apki: Android może wstrzymać apkę w tle, zanim wysyłka się skończy – wtedy zmiany pójdą przy następnym otwarciu.
