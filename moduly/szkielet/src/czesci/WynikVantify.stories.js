// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import WynikVantify from './WynikVantify.vue';
const kontroler = (wiersze) => ({ dane: () => ({ wiersze }) });
export default { title: 'Części/WynikVantify', component: WynikVantify }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Typowy = { args: { T: (pl, en) => pl, kontroler: kontroler([
  { etykieta: 'Podział akapitów', tekst: 'Akapity', uwaga: false }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { etykieta: 'Format wypunktowania', tekst: 'Punkty', uwaga: true }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
]) } };
export const Puste = { args: { T: (pl, en) => pl, kontroler: kontroler([]) } };