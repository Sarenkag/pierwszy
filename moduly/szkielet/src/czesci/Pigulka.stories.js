// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import Pigulka from './Pigulka.vue';
export default { title: 'Części/Pigułka', component: Pigulka, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  argTypes: { tryb: { control: 'select', options: ['', 'zalegla', 'nierozpoczeta', 'wtrakcie', 'wstrzymana', 'gotowa', 'odzyskana'] }, ton: { control: { type: 'number', min: 0, max: 4 } } } };
export const Zalegla = { args: { tryb: 'zalegla' } };
export const Nierozpoczeta = { args: { tryb: 'nierozpoczeta' } };
export const WTrakcie = { args: { tryb: 'wtrakcie' } };
export const Wstrzymana = { args: { tryb: 'wstrzymana' } };
export const Gotowa = { args: { tryb: 'gotowa' } };
export const Odzyskana = { args: { tryb: 'odzyskana' } };
export const TekstITon = { args: { tekst: 'Aktywne', ton: 1 } };
