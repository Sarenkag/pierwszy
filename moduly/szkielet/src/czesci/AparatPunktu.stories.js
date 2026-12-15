// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import AparatPunktu from './AparatPunktu.vue';
export default { title: 'Części/AparatPunktu', component: AparatPunktu };
export const BezZdjec = { args: { liczba: 0, tytul: 'Łazienka' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const ZeZdjeciami = { args: { liczba: 12, tytul: 'Łazienka' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const WPrzegladzie = { args: { liczba: 3, tytul: 'Pokój', przeglad: true } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki