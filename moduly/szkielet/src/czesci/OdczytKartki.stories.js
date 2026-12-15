// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Kontroler odczytu kartki (inspekcje/kartka.js, OESTKartka.okno) daje: podpowiedz i dni: [{ nazwa (data DD/MM/YYYY), pola: [{ k, nazwa, typ: 'tak'|'ph'|'temp', v, sprawdz }] }].
import OdczytKartki from './OdczytKartki.vue';
const kontroler = (dane) => ({ dane: () => ({ ...dane }), na: () => () => {}, akcja: () => {} });
const tydzien = [
  { nazwa: '08/12/2026', pola: [ { k: '0.0', nazwa: 'Outside Grilles Cleaned', typ: 'tak', v: 'yes', sprawdz: false }, { k: '0.1', nazwa: 'pH Test', typ: 'ph', v: '7.05', sprawdz: false }, { k: '0.2', nazwa: 'Water Temperature (°C)', typ: 'temp', v: '12', sprawdz: false } ] },
  { nazwa: '09/12/2026', pola: [ { k: '1.0', nazwa: 'Outside Grilles Cleaned', typ: 'tak', v: 'no', sprawdz: false }, { k: '1.1', nazwa: 'pH Test', typ: 'ph', v: '', sprawdz: true }, { k: '1.2', nazwa: 'Water Temperature (°C)', typ: 'temp', v: '38', sprawdz: false } ] }
];
export default { title: 'Części/OdczytKartki', component: OdczytKartki,
  render: (a) => ({ components: { OdczytKartki }, setup: () => ({ a, T: (pl) => pl }), template: '<OdczytKartki v-bind="a" :T="T" />' }) };
export const Tydzien = { args: { kontroler: kontroler({ podpowiedz: 'Sprawdź odczyt z kartką. Puste pola z „Sprawdź” uzupełnij albo zostaw – wpiszesz je później w dniu.', dni: tydzien }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const DoSprawdzenia = { args: { kontroler: kontroler({ podpowiedz: 'Gemma odczytała kartkę niepewnie – uzupełnij pola z „Sprawdź”.', dni: [ { nazwa: '08/12/2026', pola: [ { k: '0.0', nazwa: 'Outside Grilles Cleaned', typ: 'tak', v: '', sprawdz: true }, { k: '0.1', nazwa: 'pH Test', typ: 'ph', v: '12.40', sprawdz: true }, { k: '0.2', nazwa: 'Water Temperature (°C)', typ: 'temp', v: '', sprawdz: true } ] } ] }) } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki