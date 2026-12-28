// Testy wpływu zmian na wybór testów (pomocnik testu, pełna regresja, push na main, brak przełącznika „bezpieczne”): podzielone z gate.test.cjs dla szybkości.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync, execFileSync } = require('node:child_process');
const { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run } = require('./pomoc-bramki.cjs');

test('Wpływ: zmieniony test lub jego pomocnik = ten test', () => {
  assert.deepEqual(sel(impact({ 'app/tests/ekran-ui-check.cjs': '//' })), ['ekran-ui-check.cjs']);
  assert.deepEqual(sel(impact({ 'app/tests/pomoc.cjs': '//' })), ['raport-ui-check.cjs']);
  assert.deepEqual(sel(impact({ 'app/tests/a.test.cjs': '//' })), [], 'test Node: G0 i tak zawsze w całości');
});
test('Wpływ: pełna regresja – plik bramki, plik nieznany, plik apki bez wczytania, usunięty plik, nowy test bez mapy', () => {
  const cases = [
    [{ 'quality/x.cjs': '' }, /plik bramki/], [{ 'app/package.json': '{}' }, /plik bramki/], [{ 'Inne/plik.txt': 'x' }, /spoza mapy/],
    [{ 'app/www/sierota.js': '//' }, /żadna strona go nie wczytuje/], [{ 'app/tests/nowy-ui-check.cjs': '' }, /nie ma strony w quality\/wplyw\.json/],
    [{ 'app/tests/dane/zdjecie-1.jpg': 'x' }, /dane testów/], [{ 'app/tests/nikt.cjs': '' }, /nieznani użytkownicy/]
  ];
  for (const [files, why] of cases) { const w = impact(files); assert.equal(w.pelna, true, JSON.stringify(files)); assert.match(w.powodyPelnej.join(' '), why); assert.deepEqual(skip(w), []); }
  const w = impact({}, 'pull_request', (d, g) => g('rm', '-q', 'app/www/ekran.js'));
  assert.equal(w.pelna, true); assert.match(w.powodyPelnej.join(' '), /usunięty/);
});
test('Wpływ: push na main, merge_group i wywołanie z Android APK = zawsze pełna bramka, nawet dla samej dokumentacji', () => {
  for (const ev of ['push', 'merge_group', 'workflow_dispatch']) { const w = impact({ 'docs/X.md': 'x' }, ev); assert.equal(w.pelna, true); assert.deepEqual(skip(w), []); }
});
test('Wpływ: nie ma przełącznika „bezpieczne” – argumenty i zmienne spoza analizy nie zmieniają wyboru', () => {
  const { d, g } = appRepo(); write(d, { 'moduly/m/m.js': '//' }); g('commit', '-qam', 'pr');
  const out = path.join(d, 'w.json');
  const p = spawnSync(process.execPath, [path.join(Q, 'wplyw.cjs'), '--root', d, '--base', 'main', '--event', 'pull_request', '--json', out, '--bezpieczne', '--skip', 'all'], { encoding: 'utf8', env: { ...process.env, OEST_BEZPIECZNE: '1', OEST_SKIP: '1' } });
  assert.equal(p.status, 0); assert.deepEqual(sel(JSON.parse(fs.readFileSync(out, 'utf8'))), ['ekran-ui-check.cjs', 'raport-ui-check.cjs']);
});
