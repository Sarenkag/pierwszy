// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Napis bierze się ze slotu: bez slotu kafelek pokazuje samą ikonę.
import KafelZdjecia from './KafelZdjecia.vue';
const ikona = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' fill='%2390a4ae'/%3E%3C/svg%3E";
const zNapisem = (a) => ({ components: { KafelZdjecia }, setup: () => ({ a }), template: '<KafelZdjecia v-bind="a">Notatka</KafelZdjecia>' }); // i18n-ok: dane przykładowe Storybooka, nie tekst apki
const bezNapisu = (a) => ({ components: { KafelZdjecia }, setup: () => ({ a }), template: '<KafelZdjecia v-bind="a" />' });
export default { title: 'Części/KafelZdjecia', component: KafelZdjecia, render: zNapisem };
export const ZNapisem = { args: { ikona }, render: zNapisem };
export const BezNapisu = { args: { ikona }, render: bezNapisu };