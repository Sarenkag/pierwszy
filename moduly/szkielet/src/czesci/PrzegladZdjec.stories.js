// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// edycja pokazuje obok × też ✏️; bez zdjęć nie zostaje nic do pokazania.
import PrzegladZdjec from './PrzegladZdjec.vue';
const T = (pl) => pl;
const zdjecie = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'%3E%3Crect width='16' height='9' fill='%2390a4ae'/%3E%3C/svg%3E";
const lista = [ { i: 1, url: zdjecie, alt: 'Punkt 1' }, { i: 2, url: zdjecie, alt: 'Punkt 2' }, { i: 3, url: zdjecie, alt: 'Punkt 3' } ]; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export default { title: 'Części/PrzegladZdjec', component: PrzegladZdjec };
export const TrzyZdjecia = { args: { zdjecia: lista, edycja: false, T } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const ZEdycja = { args: { zdjecia: lista, edycja: true, T } };
export const BezZdjec = { args: { zdjecia: [], edycja: false, T } };