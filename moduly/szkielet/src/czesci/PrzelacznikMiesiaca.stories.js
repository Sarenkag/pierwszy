// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Strzałki wołają zmian z -1 i 1; nazwa miesiąca jest kapitalizowana stylem.
import PrzelacznikMiesiaca from './PrzelacznikMiesiaca.vue';
const T = (pl) => pl;
export default { title: 'Części/PrzelacznikMiesiaca', component: PrzelacznikMiesiaca };
export const Grudzien = { args: { miesiac: 'grudzień 2026', T } };
export const Styczen = { args: { miesiac: 'styczeń 2027', T } };