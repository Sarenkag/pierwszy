// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Klocek 2 górnego paska: pogoda pokazuje się tylko gdy jest w propsach (ikona z POGODA); stuknięcie w nią woła zdarzenie „pogoda”.
import LogoTytul from './LogoTytul.vue';
export default { title: 'Części/LogoTytul', component: LogoTytul, args: { tytul: 'Menu główne', data: 'śr., 25 lis' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const ZPogoda = { args: { tytul: 'Menu główne', data: 'śr., 25 lis', pogoda: { ikona: 'cloud', temp: '4°C' } } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const BezPogody = { args: { tytul: 'Inspekcje', data: 'czw., 26 lis', pogoda: null } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki