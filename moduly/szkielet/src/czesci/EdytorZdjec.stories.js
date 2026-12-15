// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler edytora daje dane w kształcie z moduly/aparat; tu kontroler tylko oddaje dane i bierze akcje.
import EdytorZdjec from './EdytorZdjec.vue';
const kontroler = (dane) => ({ dane: () => dane, akcja: () => {} });
const kolory = ['#ff2d2d', '#ffd400', '#21d36b', '#2f8bff', '#ffffff', '#111111'];
const grubosci = [{ k: 'S', v: 4, etykieta: 'Width S' }, { k: 'M', v: 8, etykieta: 'Width M' }, { k: 'L', v: 14, etykieta: 'Width L' }]; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
const grupy = [ // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { podpis: 'Draw', narzedzia: [{ k: 'arrow', etykieta: 'Arrow' }, { k: 'line', etykieta: 'Line' }, { k: 'rect', etykieta: 'Square' }] },
  { podpis: 'Circle', narzedzia: [{ k: 'c1', etykieta: 'Small circle' }, { k: 'c2', etykieta: 'Medium circle' }, { k: 'c3', etykieta: 'Large circle' }] },
  { podpis: 'Crop', narzedzia: [{ k: 'crop', etykieta: 'Crop' }] }];
const dane = (o) => ({ narzedzie: 'arrow', kolor: kolory[0], grubosc: 8, zapisuje: false, koniec: false, grupy, kolory, grubosci, etykietaKoloru: 'Colour', ...o });
export default { title: 'Części/EdytorZdjec', component: EdytorZdjec,
  render: (a) => ({ components: { EdytorZdjec }, setup: () => ({ a, T: (pl) => pl }), template: '<EdytorZdjec v-bind="a" :T="T" />' }) };
export const Rysowanie = { args: { kontroler: kontroler(dane({})) } };
export const Kadrujacy = { args: { kontroler: kontroler(dane({ narzedzie: 'crop', kolor: kolory[3], grubosc: 14 })) } };
export const Zapisywanie = { args: { kontroler: kontroler(dane({ zapisuje: true })) } };