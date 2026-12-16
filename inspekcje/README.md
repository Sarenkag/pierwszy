# Inspekcje

Aplikacja na telefon do raportów z inspekcji (checklista + zdjęcia → DOCX i PDF, raporty po angielsku).

- Rodzaje: Distribution Boards, ATS, Local Isolators.
- Szybki tryb: urządzenie → usterki jednym dotknięciem / checklista (domyślnie OK) → zdjęcie → data (proponowana ze zdjęcia) → **Do kolejki**.
- Działa bez zasięgu: raport powstaje w telefonie i czeka w kolejce. Kolejka wysyła się sama, gdy wróci sieć (apka musi być otwarta).
- Wysyłka i zapis idą przez logowanie Google w apce (Gmail + Google Drive), bez osobnego skryptu.

Pliki:
- `index.html` — aplikacja.
- `manifest.webmanifest`, `icon-*.png` — instalacja na ekranie głównym (bez pracy offline: service worker usunięty 22/11/2026).
