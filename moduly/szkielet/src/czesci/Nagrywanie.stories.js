// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler nagrywania (moduly/notatki/glos.js) daje: czas ('0:00 / 1:30'), postep 0–1, podpowiedz i napis „Zakończ”.
import Nagrywanie from './Nagrywanie.vue';
const kontroler = (dane) => ({ dane: () => ({ ...dane }), na: () => () => {}, akcja: () => {} });
export default { title: 'Części/Nagrywanie', component: Nagrywanie,
  render: (a) => ({ components: { Nagrywanie }, setup: () => ({ a, T: (pl) => pl }), template: '<Nagrywanie v-bind="a" :T="T" />' }) };
export const Start = { args: { kontroler: kontroler({ czas: '0:00 / 1:30', postep: 0, podpowiedz: 'Mów teraz. Puść przycisk albo stuknij Zakończ.', zakoncz: 'Zakończ' }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const WTrakcie = { args: { kontroler: kontroler({ czas: '0:12 / 1:30', postep: 0.13, podpowiedz: 'Mów teraz. Puść przycisk albo stuknij Zakończ.', zakoncz: 'Zakończ' }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki