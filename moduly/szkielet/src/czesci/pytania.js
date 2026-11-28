// Wspólne dla klocków Pytanie.vue i GrupaPytan.vue (układ pytań, wariant B – Grzegorz 25.11.2026, „tak” 28.11.2026).
// Pytanie p: { i, tekst, stan, przyciski: [{ stan, tekst, etykieta, klasa: 'ok'|'fail'|'na' }], … } – przyciski z rodzaju inspekcji, nie z klocka.
export function klasaOdpowiedzi(p) { const b = (p.przyciski || []).find(x => x.stan === p.stan); return b ? b.klasa : ''; }
export const KOLOR_ODPOWIEDZI = { ok: 'success', fail: 'danger', na: 'medium' };
// licznik karty: „4/4 OK” albo „N nie OK”; pominięte (–, N/A) nie wchodzą do licznika
export function licznikGrupy(pytania, T) {
  const k = pytania.map(klasaOdpowiedzi), zle = k.filter(x => x === 'fail').length;
  if (zle) return { tekst: T(zle + ' nie OK', zle + ' not OK'), zle: true };
  return { tekst: k.filter(x => x === 'ok').length + '/' + k.filter(x => x && x !== 'na').length + ' OK', zle: false };
}
