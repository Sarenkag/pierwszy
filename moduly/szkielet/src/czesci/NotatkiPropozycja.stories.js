// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler propozycji z notatek (moduly/notatki, OESTNotatki.offer) daje: naglowek, tekst (do poprawienia) i ostrzezenie o liczbach z notatek, których w nim brakuje.
import NotatkiPropozycja from './NotatkiPropozycja.vue';
const kontroler = (dane) => ({ dane: () => ({ ...dane }), na: () => () => {}, akcja: () => {} });
export default { title: 'Części/NotatkiPropozycja', component: NotatkiPropozycja,
  render: (a) => ({ components: { NotatkiPropozycja }, setup: () => ({ a, T: (pl) => pl }), template: '<NotatkiPropozycja v-bind="a" :T="T" />' }) };
export const Propozycja = { args: { kontroler: kontroler({ naglowek: 'Propozycja z notatek — sprawdź i popraw. Nic nie wstawiam samo.', tekst: 'Crane fault on floor 5. Pump stopped twice.', ostrzezenie: '' }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const ZOstrzezeniem = { args: { kontroler: kontroler({ naglowek: 'Propozycja z notatek — sprawdź i popraw. Nic nie wstawiam samo.', tekst: 'Crane fault on floor 5.', ostrzezenie: 'W oryginale jest „2”, a w tekście EN nie ma. Dopisz albo zostaw.' }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki