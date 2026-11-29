import WyborPracy from './WyborPracy.vue';
// Ekran zlecenia Reactive, wariant B (Grzegorz 26/11/2026). Teksty w przykładzie to przykład, nie dane.
export default { title: 'Reactive/Co zrobiłem', component: WyborPracy, args: { w: { etykieta: 'Co zrobiłem', wartosc: 'repaired', opcje: [{ id: 'repaired', nazwa: 'Naprawione' }, { id: 'replaced', nazwa: 'Wymienione' }, { id: 'temporary', nazwa: 'Zabezpieczone tymczasowo' }, { id: 'contractor', nazwa: 'Potrzebna firma' }, { id: 'inspected', nazwa: 'Sprawdzone – usterka potwierdzona' }] } },
  render: (a) => ({ components: { WyborPracy }, setup: () => ({ a, T: (pl) => pl }), template: '<ion-list><WyborPracy v-bind="a" :T="T" /></ion-list>' }) };
export const Normalnie = {};
