// Wspólne dla klocków Pytanie.vue i GrupaPytan.vue (układ pytań, wariant B – Grzegorz 25.11.2026, „tak” 28.11.2026).
// Pytanie p: { i, tekst, stan, przyciski: [{ stan, tekst, etykieta, klasa: 'ok'|'fail'|'na' }], … } – przyciski z rodzaju inspekcji, nie z klocka.
export function klasaOdpowiedzi(p) { const b = (p.przyciski || []).find(x => x.stan === p.stan); return b ? b.klasa : ''; }
import { checkmark, close, remove } from 'ionicons/icons';
export const KOLOR_ODPOWIEDZI = { ok: 'success', fail: 'danger', na: 'medium' };
// przełącznik w wierszu pytania zawsze ikonkami jak na obrazku B (Grzegorz 28/11/2026): ✓ ✗ –; słowa (Yes/No/N/A, TAK/NIE) zostają w etykiecie i raporcie
export const IKONA_ODPOWIEDZI = { ok: checkmark, fail: close, na: remove };
// licznik karty: „4/4 OK” albo „N nie OK”; pominięte (–, N/A) nie wchodzą do licznika
export function licznikGrupy(pytania, T) {
  const k = pytania.map(klasaOdpowiedzi), zle = k.filter(x => x === 'fail').length;
  if (zle) return { tekst: T(zle + ' nie OK', zle + ' not OK'), zle: true };
  return { tekst: k.filter(x => x === 'ok').length + '/' + k.filter(x => x && x !== 'na').length + ' OK', zle: false };
}
