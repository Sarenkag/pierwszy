// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import Awatar from './Awatar.vue';
export default { title: 'Części/Awatar', component: Awatar,
  render: (a) => ({ components: { Awatar }, setup: () => ({ a, T: (pl) => pl }), template: '<div><Awatar v-bind="a" :T="T" /></div>' }) };
export const Inicjaly = { args: { inicjaly: 'GS' } };