// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler paska notatek (OESTNotatki.pasek) daje: ikonyTryb, n, polacz, ikony, dodaje, laczy, bezNagrywania i napis „Połącz”.
import Notatki from './Notatki.vue';
const kontroler = (dane) => ({ dane: () => ({ ...dane }), na: () => () => {}, akcja: () => {} });
export default { title: 'Części/Notatki', component: Notatki,
  args: { opcje: { scope: () => 'punkty', ctx: () => 'Tower A · L1', title: () => 'Przykładowa inspekcja', join: 'Połącz notatki w opis', ok: 'Wstaw', icons: false, onJoin: () => {}, onSaved: () => {}, onError: () => {} } }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  render: (a) => ({ components: { Notatki }, setup: () => ({ a, T: (pl) => pl }), template: '<Notatki v-bind="a" :T="T" />' }) };
export const Tekst = { args: { kontroler: kontroler({ ikonyTryb: false, n: 3, polacz: false, ikony: [], dodaje: false, laczy: false, bezNagrywania: false, napisPolacz: '' }) } };
export const Ikony = { args: { kontroler: kontroler({ ikonyTryb: true, n: 2, polacz: false, ikony: [{ id: 'n1', nr: 1, rodzaj: 'glos', stan: 'ready' }, { id: 'n2', nr: 2, rodzaj: 'tekst', stan: 'w' }], dodaje: false, laczy: false, bezNagrywania: false, napisPolacz: '' }) } };
export const Laczy = { args: { kontroler: kontroler({ ikonyTryb: false, n: 3, polacz: true, ikony: [], dodaje: false, laczy: true, bezNagrywania: false, napisPolacz: 'Połącz notatki w opis' }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const BezNagrywania = { args: { kontroler: kontroler({ ikonyTryb: false, n: 3, polacz: false, ikony: [], dodaje: false, laczy: false, bezNagrywania: true, napisPolacz: '' }) } };