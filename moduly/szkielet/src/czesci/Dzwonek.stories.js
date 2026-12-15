// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Licznik > 0 pokazuje czerwoną odznakę; 0 albo brak – sama ikona.
import Dzwonek from './Dzwonek.vue';
export default { title: 'Części/Dzwonek', component: Dzwonek,
  render: (a) => ({ components: { Dzwonek }, setup: () => ({ a, T: (pl) => pl }), template: '<Dzwonek v-bind="a" :T="T" />' }) };
export const ZLicznikiem = { args: { licznik: 3 } };
export const BezLicznika = { args: { licznik: 0 } };