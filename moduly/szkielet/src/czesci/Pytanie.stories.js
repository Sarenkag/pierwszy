import Pytanie from './Pytanie.vue';
// Układ pytań, wariant B (Grzegorz 25.11.2026, „tak” 28.11.2026). Teksty w przykładzie to przykład, nie dane.
const przyciski = [{ stan: 'ok', tekst: '✓', etykieta: 'OK', klasa: 'ok' }, { stan: 'fail', tekst: '✗', etykieta: 'Nie OK', klasa: 'fail' }, { stan: 'na', tekst: '–', etykieta: 'Pomiń', klasa: 'na' }];
const p = { i: 0, tekst: 'Przykładowe pytanie', etykieta: 'Przykładowe pytanie', stan: 'ok', przyciski, powody: [], zdjecia: [], edycja: false, notatka: { tekst: '', podpowiedz: 'Notatka (trafi do raportu)' } };
export default { title: 'Klocki/Inspekcja/Pytanie', component: Pytanie, args: { p },
  render: (a) => ({ components: { Pytanie }, setup: () => ({ a, T: (pl) => pl }), template: '<ion-list><Pytanie v-bind="a" :T="T" @odpowiedz="s => a.p = { ...a.p, stan: s }" @notatka="t => a.p = { ...a.p, notatka: { ...a.p.notatka, tekst: t } }" /></ion-list>' }) };
export const Normalnie = {};
export const NieOK = { name: 'Nie OK z notatką', args: { p: { ...p, stan: 'fail', notatka: { tekst: 'Przykładowa notatka', podpowiedz: '' } } } };
export const TakNie = { name: 'TAK / NIE', args: { p: { ...p, stan: 'ok', przyciski: [{ stan: 'ok', tekst: 'TAK', klasa: 'ok' }, { stan: 'fail', tekst: 'NIE', klasa: 'fail' }] } } };
