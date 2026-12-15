// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import PasekDni from './PasekDni.vue';
export default { title: 'Części/Pasek dni', component: PasekDni }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
const NAZWY = ['ND', 'PN', 'WT', 'ŚR', 'CZ', 'PT', 'SO'], POG = ['sunny', 'partly-sunny', 'cloudy', 'rainy', 'cloud', 'snow', 'thunderstorm']; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
const dni = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(2026, 10, 22 + i), wd = d.getDay();
  const k = '2026-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return { k, nazwa: i === 1 ? 'DZIŚ' : NAZWY[wd], numer: d.getDate(), pogoda: i < 8 ? POG[i % 7] : '', licznik: i === 1 ? '0/13' : i === 3 ? '2/5' : '', // i18n-ok: dane przykładowe Storybooka, nie tekst apki
    dzis: i === 1, minal: i === 0, praca: wd > 0 && wd < 6, wybrany: false };
});
export const DwaTygodnie = { args: { dni } };
export const WybranyDzien = { args: { dni: dni.map((x, i) => ({ ...x, wybrany: i === 3 })) } };
