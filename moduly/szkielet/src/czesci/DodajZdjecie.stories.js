// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import DodajZdjecie from './DodajZdjecie.vue';
export default { title: 'Części/DodajZdjecie', component: DodajZdjecie };
export const ZAparatu = { args: { tryb: 'aparat' } };
export const ZGalerii = { args: { tryb: 'galeria' } };
export const Formularz = { args: { formularz: true, tryb: 'aparat' } };