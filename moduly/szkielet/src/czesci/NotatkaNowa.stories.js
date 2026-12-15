// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler „nowa notatka” (OESTNotatki.write) daje: naglowek (opis pola) i tekst (to, co wpisano).
import NotatkaNowa from './NotatkaNowa.vue';
const kontroler = (dane) => ({ dane: () => ({ ...dane }), na: () => () => {}, akcja: () => {} });
export default { title: 'Części/NotatkaNowa', component: NotatkaNowa,
  render: (a) => ({ components: { NotatkaNowa }, setup: () => ({ a, T: (pl) => pl }), template: '<NotatkaNowa v-bind="a" :T="T" />' }) };
export const Puste = { args: { kontroler: kontroler({ naglowek: 'Wpisz notatkę — po polsku albo po angielsku. Angielski tekst do raportu zrobi się sam.', tekst: '' }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Wpisane = { args: { kontroler: kontroler({ naglowek: 'Wpisz notatkę — po polsku albo po angielsku. Angielski tekst do raportu zrobi się sam.', tekst: 'Awaria dźwigu na piętrze 5.' }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki