// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Dane klocka w kształcie z opisu w Klocek.vue (lista podaje dane, klocek niczego nie liczy).
import Klocek from './Klocek.vue';
export default { title: 'Części/Klocek', component: Klocek }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
const k = { id: 'TA', grupa: 'fire', nazwa: 'Tryskacze – zawory alarmowe', znak: 'TA', czestotliwosc: '3M', formularz: 'brak', status: { tryb: 'wtrakcie' },
  termin: { tekst: '25/11/2026', ton: '' }, numer: '1234567', procent: 40,
  ikony: [{ rodzaj: 'zdjecia', n: 3 }, { rodzaj: 'pytania', n: '4/10' }, { rodzaj: 'usterki', n: 1, ton: 'red' }, { rodzaj: 'notatki', n: 2 }] };
export const WTrakcie = { args: { k } };
export const Zalegla = { args: { k: { ...k, id: 'TB', grupa: 'water', nazwa: 'Pompy wody', znak: 'TB/L13', status: { tryb: 'zalegla' }, termin: { tekst: '20/11/2026', ton: 'red' }, formularz: 'blad', procent: 0 } } };
export const Gotowa = { args: { k: { ...k, id: 'EL', grupa: 'elec', nazwa: 'Rozdzielnie elektryczne', status: { tryb: 'gotowa' }, formularz: 'ok', procent: 100, ikony: [{ rodzaj: 'wysylka', n: 1 }] } } };
export const Planowana = { args: { k: { ...k, id: 'ME', grupa: 'mech', nazwa: 'Centrale wentylacyjne', status: { tryb: 'nierozpoczeta' }, termin: { tekst: 'jutro', ton: 'jutro' }, procent: null, ikony: [], przygaszony: true } } };
export const DlugaNazwa = { args: { k: { ...k, nazwa: 'Bardzo długa nazwa inspekcji, która nie mieści się w jednej linii klocka na telefonie' } } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
