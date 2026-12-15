// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler kroków daje dane w kształcie z OESTCzesci.kroki: kroki [{ tekst, stan: 'trwa'|'ok'|'blad', opis, cytat, done }] i koniec.
import Kroki from './Kroki.vue';
const kontroler = (stan) => ({ dane: () => ({ kroki: stan.kroki.map((k) => ({ ...k })), koniec: stan.koniec ? { ...stan.koniec } : null }), na: () => () => {} });
const wTrakcie = { kroki: [
  { tekst: 'Dodaję notatkę', stan: 'ok', opis: '', cytat: 'Awaria dźwigu', done: false }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { tekst: 'Łączę z Dyskiem', stan: 'trwa', opis: '', cytat: '', done: false }], // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  koniec: null };
export default { title: 'Części/Kroki', component: Kroki,
  render: (a) => ({ components: { Kroki }, setup: () => ({ a, T: (pl) => pl }), template: '<Kroki v-bind="a" :T="T" />' }) };
export const WTrakcie = { args: { kontroler: kontroler(wTrakcie) } };
export const Sukces = { args: { kontroler: kontroler({ kroki: [
  { tekst: 'Dodaję notatkę', stan: 'ok', opis: '', cytat: 'Awaria dźwigu', done: false }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { tekst: 'Łączę z Dyskiem', stan: 'ok', opis: '', cytat: '', done: true }], // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  koniec: { ok: true, tekst: 'Wysłane.' } }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Blad = { args: { kontroler: kontroler({ kroki: [
  { tekst: 'Dodaję notatkę', stan: 'ok', opis: '', cytat: '', done: false }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { tekst: 'Łączę z Dyskiem', stan: 'blad', opis: 'Brak internetu.', cytat: '', done: false }], // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  koniec: { ok: false, tekst: 'Brak internetu.' } }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki