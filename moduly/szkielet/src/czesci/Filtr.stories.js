// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
import { ref } from 'vue';
import Filtr from './Filtr.vue';
export default { title: 'Części/Filtr', component: Filtr, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  render: (args) => ({ components: { Filtr }, setup() { const w = ref(args.wybrane); return { args, w }; },
    template: '<Filtr v-bind="args" :wybrane="w" @zmiana="v => (w = v)"></Filtr>' }) };
const grupy = [{ id: 'fire', nazwa: 'Fire', kolor: true }, { id: 'water', nazwa: 'Water', kolor: true }, { id: 'elec', nazwa: 'Elec', kolor: true }, { id: 'mech', nazwa: 'Mech', kolor: true }, { id: 'sub', nazwa: 'Sub', kolor: true }, { id: 'roz', nazwa: 'Rozpoczęte' }]; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const GrupyInspekcji = { args: { opcje: grupy, wybrane: [], wiele: true, pusty: 'Wszystkie' } };
export const Reactive = { args: { opcje: [{ id: 'akt', nazwa: 'Aktywne' }, { id: 'zak', nazwa: 'Zakończone' }], wybrane: 'akt', pusty: 'Wszystkie' } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
