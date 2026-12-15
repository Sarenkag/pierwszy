// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import Kafelki from './Kafelki.vue';
import { KAFELKI } from '../ekrany/glowny/ikony.js';
export default { title: 'Części/Kafelki', component: Kafelki }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const EkranGlowny = { args: { lista: [
  { id: 'inspekcje', ikona: KAFELKI.inspekcje, tytul: 'Inspekcje' }, { id: 'reactive', ikona: KAFELKI.reactive, tytul: 'Reactive' },
  { id: 'powertrace', ikona: KAFELKI.powertrace, tytul: 'Power trace' }, { id: 'kalendarz', ikona: KAFELKI.kalendarz, tytul: 'Kalendarz' },
  { id: 'klucze', ikona: KAFELKI.klucze, tytul: 'Klucze' }, { id: 'handover', ikona: KAFELKI.handover, tytul: 'Handover' }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { id: 'nowosci', ikona: KAFELKI.nowosci, tytul: 'Nowości firm', licznik: 1 }, { id: 'ustawienia', ikona: KAFELKI.ustawienia, tytul: 'Ustawienia' }] } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const ZPodpisami = { args: { lista: [
  { id: 'a', ikona: KAFELKI.ustawienia, tytul: 'Konto', podpis: 'Google, profil' }, { id: 'b', ikona: KAFELKI.handover, tytul: 'Raporty', podpis: 'Word i PDF' }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { id: 'c', ikona: KAFELKI.klucze, tytul: 'Poczta', podpis: 'Wysyłka raportów', licznik: 2 }, { id: 'd', ikona: KAFELKI.nowosci, tytul: 'O aplikacji' }] } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
