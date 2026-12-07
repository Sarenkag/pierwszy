// Klocek „Open Vantify” w inspekcji (inspekcje/vantify-klocek.js) – przegląd kodu 07/12/2026, pkt 5: zmiana daty tej samej inspekcji
// przenosi założone zlecenie pod nową datę (bez drugiego zakładania); kolejna inspekcja w nowym terminie PPM nie przejmuje starego numeru.
const test = require('node:test'), assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const KOD = fs.readFileSync(path.join(__dirname, '../../inspekcje/vantify-klocek.js'), 'utf8');

function strona(szkic) {
  const ls = new Map(), el = id => ({ id, hidden: false, disabled: false, textContent: '', addEventListener() {} });
  const w = {
    localStorage: { get length() { return ls.size; }, key: i => [...ls.keys()][i], getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) },
    OESTReactiveVantify: { state: d => d.vantify && d.vantify.id ? 'open' : 'none', photosMissing: () => false }
  };
  vm.runInNewContext(KOD, { window: w });
  const els = { vtBtn: el('vtBtn'), vtHint: el('vtHint'), dzien: el('dzien') }, s = { data: new Date(2026, 11, 5), szkic };
  w.OESTVantifyKlocek.init({ $: id => els[id], T: (pl) => pl, zbuduj: () => Promise.resolve({}), blad: String,
    dzien: d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
    stan: () => ({ typ: { id: 'GEN', flush: { vantify: true } }, tryb: 'one', ppm: { id: 'P1' }, data: s.data, szkic: s.szkic, blokada: false, zajete: false }) });
  return { ls, btn: els.vtBtn, s, render: () => w.OESTVantifyKlocek.render() };
}

test('zmiana daty tej samej inspekcji: zlecenie idzie za nową datą – przycisk „✓ Vantify #nr”, nie „Open Vantify”', () => {
  const p = strona('draft_GEN|c@2026-12-10');
  p.ls.set('oest-vt-P1-2026-12-05', JSON.stringify({ id: 123, szkic: 'draft_GEN|c@2026-12-10' }));
  p.render();
  assert.equal(p.btn.textContent, '✓ Vantify #123');
  p.s.data = new Date(2026, 11, 4); p.render();
  assert.equal(p.btn.textContent, '✓ Vantify #123');
  assert.ok(p.ls.has('oest-vt-P1-2026-12-04') && !p.ls.has('oest-vt-P1-2026-12-05'), 'stan pod nową datą, stara pusta');
});

test('kolejna inspekcja w nowym terminie PPM nie przejmuje zlecenia poprzedniej', () => {
  const p = strona('draft_GEN|c@2026-12-17');
  p.ls.set('oest-vt-P1-2026-12-05', JSON.stringify({ id: 123, szkic: 'draft_GEN|c@2026-12-10' }));
  p.render();
  p.s.data = new Date(2026, 11, 12); p.render();
  assert.equal(p.btn.textContent, 'Open Vantify');
  assert.ok(p.ls.has('oest-vt-P1-2026-12-05') && !p.ls.has('oest-vt-P1-2026-12-12'), 'stare zlecenie zostaje przy swojej dacie');
});

test('zlecenie bez zapisanej inspekcji (sprzed poprawki) i nowa data z własnym zleceniem – nic nie jest przenoszone', () => {
  const p = strona('draft_GEN|c@2026-12-10');
  p.ls.set('oest-vt-P1-2026-12-05', JSON.stringify({ id: 1 }));
  p.render(); p.s.data = new Date(2026, 11, 4); p.render();
  assert.ok(p.ls.has('oest-vt-P1-2026-12-05'));
  const q = strona('draft_GEN|c@2026-12-10');
  q.ls.set('oest-vt-P1-2026-12-05', JSON.stringify({ id: 1, szkic: 'draft_GEN|c@2026-12-10' }));
  q.ls.set('oest-vt-P1-2026-12-04', JSON.stringify({ id: 2, szkic: 'inny' }));
  q.render(); q.s.data = new Date(2026, 11, 4); q.render();
  assert.equal(JSON.parse(q.ls.get('oest-vt-P1-2026-12-04')).id, 2, 'cudze zlecenie pod nową datą nie nadpisane');
  assert.equal(JSON.parse(q.ls.get('oest-vt-P1-2026-12-05')).id, 1);
});
