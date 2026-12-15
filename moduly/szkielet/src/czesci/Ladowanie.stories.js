// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kółko „pracuję” w miejscu treści (OESTLadowanie.inline): jeden widoczny stan – kółko i tekst obok siebie.
import Ladowanie from './Ladowanie.vue';
export default { title: 'Części/Ladowanie', component: Ladowanie,
  render: (a) => ({ components: { Ladowanie }, setup: () => ({ a, T: (pl) => pl }), template: '<Ladowanie v-bind="a" :T="T" />' }) };
export const ZTekstem = { args: { tekst: 'Wysyłam raport' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const BezTekstu = { args: { tekst: '' } };