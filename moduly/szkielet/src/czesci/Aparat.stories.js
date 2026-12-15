// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import Aparat from './Aparat.vue';
const kontroler = (dane) => ({ dane: () => dane, akcja: () => {} });
const zdjecie = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%2390a4ae'/%3E%3C/svg%3E";
export default { title: 'Części/Aparat', component: Aparat,
  render: (a) => ({ components: { Aparat }, setup: () => ({ a, T: (pl) => pl }), template: '<div><Aparat v-bind="a" :T="T" /></div>' }) };
export const PoZdjeciu = { args: { kontroler: kontroler({ url: zdjecie, komunikat: 'Zdjęcie zrobione', zajety: false }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const BezZdjecia = { args: { kontroler: kontroler({ url: null, komunikat: 'Zrób zdjęcie punktu', zajety: false }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Zajety = { args: { kontroler: kontroler({ url: zdjecie, komunikat: 'Zapisywanie zdjęcia', zajety: true }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki