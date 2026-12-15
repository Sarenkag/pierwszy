// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler kolejki daje dane w kształcie z inspekcje/kolejka-widok.js; tu tylko pokazuje je i woła akcje.
import KolejkaInsp from './KolejkaInsp.vue';
const kontroler = (dane) => ({ dane: () => dane, akcja: () => {} });
const pozycje = [ // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  { id: 'q1', kod: 'OEST-15122026', nazwa: 'Flushing', rozmiar: '1,2 MB', blad: '', pdf: '', stan: 'waiting', ton: '', potwierdz: false, usun: true },
  { id: 'q2', kod: 'OEST-14122026', nazwa: 'Reactive', rozmiar: '0,9 MB', blad: 'brak sieci', pdf: '', stan: 'error', ton: 'err', potwierdz: false, usun: true },
  { id: 'q3', kod: 'OEST-13122026', nazwa: 'Power trace', rozmiar: '2,4 MB', blad: '', pdf: 'blob:pdf', stan: 'handed over', ton: '', potwierdz: true, usun: true }];
const dane = (o) => ({ podtytul: 'To send: 3', pozycje, pusto: 'Empty.', wysylka: false, wyslijWylaczone: false, podpowiedz: 'Goes straight from your Gmail.', ...o });
export default { title: 'Części/KolejkaInsp', component: KolejkaInsp,
  render: (a) => ({ components: { KolejkaInsp }, setup: () => ({ a, T: (pl) => pl }), template: '<KolejkaInsp v-bind="a" :T="T" />' }) };
export const TrzyRaporty = { args: { kontroler: kontroler(dane({})) } };
export const WysylkaWToku = { args: { kontroler: kontroler(dane({ wysylka: true, wyslijWylaczone: true })) } };
export const Pusta = { args: { kontroler: kontroler(dane({ podtytul: 'All sent', pozycje: [], wyslijWylaczone: true })) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki