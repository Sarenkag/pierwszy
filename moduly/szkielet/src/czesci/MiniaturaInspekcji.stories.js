// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Karta ze zdjęciem i slotem pod nim: zwarta chowa marginesy slotu (pasek pod zdjęciem punktu), bez slotu zostaje samo zdjęcie.
import MiniaturaInspekcji from './MiniaturaInspekcji.vue';
const zdjecie = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'%3E%3Crect width='16' height='9' fill='%2390a4ae'/%3E%3C/svg%3E";
const zPaskiem = (a) => ({ components: { MiniaturaInspekcji }, setup: () => ({ a }), template: '<MiniaturaInspekcji v-bind="a"><p>Flushing – punkt 3</p></MiniaturaInspekcji>' }); // i18n-ok: dane przykładowe Storybooka, nie tekst apki
const bezSlotu = (a) => ({ components: { MiniaturaInspekcji }, setup: () => ({ a }), template: '<MiniaturaInspekcji v-bind="a" />' });
export default { title: 'Części/MiniaturaInspekcji', component: MiniaturaInspekcji, render: zPaskiem };
export const ZPaskiem = { args: { src: zdjecie, alt: 'Zdjęcie punktu', zwarta: false }, render: zPaskiem }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Zwarta = { args: { src: zdjecie, alt: 'Zdjęcie punktu', zwarta: true }, render: zPaskiem }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const BezSlotu = { args: { src: zdjecie, alt: '', zwarta: false }, render: bezSlotu };