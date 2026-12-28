// Poprzednia odpowiedź na pytanie (moduly/raporty/poprzedni.js, zadanie pop01, Grzegorz 28/12/2026):
// od najnowszego raportu ostatnia niepusta odpowiedź dla każdego pytania, z jej datą (dd/mm/yyyy), tylko dla danego kodu i typu.
const test = require('node:test');
const assert = require('node:assert');
const P = require('../../moduly/raporty/poprzedni.js');

const at = (y, m, d) => new Date(y, m - 1, d, 12, 0, 0).getTime(); // południe lokalne: dzień niezależny od strefy
const rep = (sentAt, qk, states, meta = { code: 'A1', type: 'tmv' }) => ({ meta: Object.assign({ sentAt }, meta), snap: { qk, states } });
const opts = { kod: 'A1', typ: 'tmv' };

test('ostatnie: dla tego samego pytania wygrywa najnowszy raport', () => {
  const r = P.ostatnie([rep(at(2026, 11, 15), ['q1'], ['fail']), rep(at(2026, 11, 20), ['q1'], ['ok'])], opts);
  assert.deepStrictEqual(r.q1, { stan: 'ok', data: '20/11/2026', t: at(2026, 11, 20) });
});

test('ostatnie: pusta odpowiedź w najnowszym raporcie ustępuje miejsca starszej odpowiedzi z jej datą', () => {
  const r = P.ostatnie([rep(at(2026, 11, 18), ['q2'], ['na']), rep(at(2026, 11, 20), ['q2'], [''])], opts);
  assert.deepStrictEqual(r.q2, { stan: 'na', data: '18/11/2026', t: at(2026, 11, 18) });
});

test('ostatnie: rekord z innym kodem lub innym typem jest pomijany', () => {
  const r = P.ostatnie([
    rep(at(2026, 11, 20), ['q1'], ['ok'], { code: 'B2', type: 'tmv' }),
    rep(at(2026, 11, 20), ['q1'], ['ok'], { code: 'A1', type: 'ppm' })
  ], opts);
  assert.deepStrictEqual(r, {});
});

test('ostatnie: rekord ze snap null jest pomijany', () => {
  const r = P.ostatnie([
    { meta: { code: 'A1', type: 'tmv', sentAt: at(2026, 11, 20) }, snap: null },
    rep(at(2026, 11, 19), ['q1'], ['ok'])
  ], opts);
  assert.deepStrictEqual(r.q1, { stan: 'ok', data: '19/11/2026', t: at(2026, 11, 19) });
});

test('ostatnie: złe wejście daje pusty wynik i nigdy nie rzuca', () => {
  assert.deepStrictEqual(P.ostatnie(null), {});
  assert.deepStrictEqual(P.ostatnie('x', opts), {});
  assert.deepStrictEqual(P.ostatnie([null, 3], opts), {});
  assert.deepStrictEqual(P.ostatnie([rep(at(2026, 11, 20), ['q1'], ['ok'])]), {}); // bez opts
});

test('ostatnie: data ma format dd/mm/yyyy z zerem wiodącym', () => {
  const r = P.ostatnie([rep(at(2026, 1, 5), ['q1'], ['ok'])], opts);
  assert.strictEqual(r.q1.data, '05/01/2026');
});

test('ostatnie: czas raportu bierze sentAt, potem Date.parse(updated), potem at', () => {
  const r = P.ostatnie([
    { meta: { code: 'A1', type: 'tmv' }, updated: '2026-11-18T12:00:00', snap: { qk: ['q1'], states: ['ok'] } },
    { meta: { code: 'A1', type: 'tmv' }, at: at(2026, 11, 19), snap: { qk: ['q2'], states: ['fail'] } },
    { meta: { code: 'A1', type: 'tmv', sentAt: at(2026, 11, 17) }, snap: { qk: ['q3'], states: ['na'] } }
  ], opts);
  assert.strictEqual(r.q1.data, '18/11/2026');
  assert.strictEqual(r.q2.data, '19/11/2026');
  assert.strictEqual(r.q3.data, '17/11/2026');
});
