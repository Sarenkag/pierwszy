// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import InfoInspekcji from './InfoInspekcji.vue';
export default { title: 'Części/Informacje o inspekcji', component: InfoInspekcji }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Przyklad = { args: { nazwa: 'Tryskacze – zawory alarmowe', wiersze: [
  { ikona: 'lok', czesci: [{ t: 'Poziom ' }, { t: 'B2', b: true }] },
  { ikona: 'czest', czesci: [{ t: 'Co ' }, { t: '3 miesiące', b: true }] }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { ikona: 'termin', czesci: [{ t: 'Termin ' }, { t: '25/11/2026', b: true }] },
  { ikona: 'form-blad', czesci: [{ t: 'Formularz: ' }, { t: 'brak zdjęcia', b: true, kolor: 'danger' }] }, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { ikona: 'pytania-mid', czesci: [{ t: 'Pytania ' }, { t: '4/10', b: true, kolor: 'warning' }] },
  { ikona: 'usterki', czesci: [{ t: 'Usterki ' }, { t: '1', b: true }] }] } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
