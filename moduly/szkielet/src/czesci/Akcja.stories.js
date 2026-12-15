// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import Akcja from './Akcja.vue';
export default { title: 'Części/Akcja (przycisk)', component: Akcja, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  render: (args) => ({ components: { Akcja }, setup: () => ({ args }), template: '<Akcja v-bind="args" expand="block">{{ args.napis }}</Akcja>' }) };
const czekaj = (ms) => new Promise(r => setTimeout(r, ms));
export const Udana = { args: { napis: 'Wyślij', busy: 'Wysyłam', fn: async (etap) => { await czekaj(800); etap('Wysyłam 2/2…'); await czekaj(800); } } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Blad = { args: { napis: 'Wyślij', busy: 'Wysyłam', fn: async () => { await czekaj(1000); throw new Error('brak sieci'); } } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Wylaczony = { args: { napis: 'Wyślij', wylaczony: true, fn: async () => {} } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
