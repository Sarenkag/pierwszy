// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import RozmiarZdjec from './RozmiarZdjec.vue';
const kontroler = { akcja: () => {}, dane: () => ({ value: '2048', options: [
  { v: '1024', pl: 'Małe', en: 'Small' }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { v: '2048', pl: 'Średnie', en: 'Medium' }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { v: '4096', pl: 'Duże', en: 'Large' }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
] }) };
export default { title: 'Części/RozmiarZdjec', component: RozmiarZdjec }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Typowy = { args: { T: (pl, en) => pl, kontroler } };