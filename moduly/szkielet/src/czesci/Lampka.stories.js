// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import Lampka from './Lampka.vue';
export default { title: 'Części/Lampka', component: Lampka, argTypes: { stan: { control: 'select', options: ['on', 'mid', 'off', 'na'] } } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Wlaczona = { args: { stan: 'on', tekst: 'Online' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Posrednia = { args: { stan: 'mid', tekst: 'Wysyłam' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Wylaczona = { args: { stan: 'off', tekst: 'HDD · brak połączenia' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const BrakDanych = { args: { stan: 'na', tekst: 'Dysk' } };
