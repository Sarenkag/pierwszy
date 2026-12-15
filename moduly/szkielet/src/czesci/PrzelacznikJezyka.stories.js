// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Jeden przycisk pokazuje bieżący język wielkimi literami; stuknięcie woła zmian.
import PrzelacznikJezyka from './PrzelacznikJezyka.vue';
const T = (pl) => pl;
export default { title: 'Części/PrzelacznikJezyka', component: PrzelacznikJezyka };
export const Polski = { args: { jezyk: 'pl', T } };
export const Angielski = { args: { jezyk: 'en', T } };