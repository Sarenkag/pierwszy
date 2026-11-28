import GrupaPytan from './GrupaPytan.vue';
import Pytanie from './Pytanie.vue';
// Układ pytań, wariant B (Grzegorz 25.11.2026, „tak” 28.11.2026): karta z licznikiem, zwijana. Teksty w przykładzie to przykład, nie dane.
const przyciski = [{ stan: 'ok', tekst: '✓', etykieta: 'OK', klasa: 'ok' }, { stan: 'fail', tekst: '✗', etykieta: 'Nie OK', klasa: 'fail' }, { stan: 'na', tekst: '–', etykieta: 'Pomiń', klasa: 'na' }];
const pytanie = (i, stan) => ({ i, tekst: 'Przykładowe pytanie ' + (i + 1), etykieta: 'Przykładowe pytanie ' + (i + 1), stan, przyciski, powody: [], zdjecia: [], notatka: { tekst: '', podpowiedz: '' } });
export default { title: 'Klocki/Inspekcja/Grupa pytań', component: GrupaPytan,
  args: { nazwa: 'Przykładowe pomieszczenie', miejsce: 'Tower A · L1', rozwinieta: true, pytania: [0, 1, 2, 3].map(i => pytanie(i, 'ok')) },
  render: (a) => ({ components: { GrupaPytan, Pytanie }, setup: () => ({ a, T: (pl) => pl }), template: '<GrupaPytan v-bind="a" :T="T"><Pytanie v-for="p in a.pytania" :key="p.i" :p="p" :T="T" /></GrupaPytan>' }) };
export const WszystkoOK = { name: 'Wszystko OK' };
export const NieOK = { name: 'Jedno nie OK', args: { pytania: [pytanie(0, 'ok'), pytanie(1, 'fail'), pytanie(2, 'ok'), pytanie(3, 'na')] } };
export const Zwinieta = { name: 'Zwinięta', args: { rozwinieta: false } };
