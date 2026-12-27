// Testy ratchetu (usunięcie pliku testu, licznik „maks”) i wpływu zmian na testy: od „Ratchet: usunięcie pliku testu z quality/tests → FAIL” do „Wpływ: dane formularza (ppm.js) = lista dotkniętych inspekcji; zmiana funkcji w ppm.js = wszystkie”; podzielone z gate.test.cjs dla szybkości.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync, execFileSync } = require('node:child_process');
const { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run } = require('./pomoc-bramki.cjs');

test('Ratchet: usunięcie pliku testu z quality/tests → FAIL', () => {
  const { d, g } = repo(M, []); const Q2 = 'quality/tests/' + 'q.test.cjs'; write(d, { [Q2]: 'assert.ok(1);\n' }); g('add', '-A'); g('commit', '-qm', 'base2'); g('branch', '-f', 'main', 'HEAD'); g('rm', '-q', Q2); g('commit', '-qm', 'pr');
  const r = ratchet(d); assert.equal(r.code, 1, r.out); assert.match(r.out, /Usunięto\/przeniesiono plik testu: quality\/tests\/q\.test\.cjs/);
});
test('Ratchet: licznik „maks” wpisu zasad może tylko maleć – obniżenie → PASS; podniesienie albo usunięcie licznika → FAIL', () => {
  for (const [nowy, kod] of [[1, 0], [3, 1], [undefined, 1]]) {
    const { d, g } = repo(M, []);
    write(d, { 'quality/baselines/zasady.json': JSON.stringify({ entries: [{ id: 'JM|historia|a.js', maks: 2 }] }) }); g('add', '-A'); g('commit', '-qm', 'base2');
    write(d, { 'quality/baselines/zasady.json': JSON.stringify({ entries: [{ id: 'JM|historia|a.js', ...(nowy ? { maks: nowy } : {}) }] }) }); g('commit', '-qam', 'pr');
    g('branch', '-f', 'main', 'HEAD~1');
    const r = ratchet(d); assert.equal(r.code, kod, r.out); if (kod) assert.match(r.out, /podniesiono „maks”/);
  }
});
test('Ratchet: usunięcie pliku testu z app/tests → FAIL', () => {
  const { d, g } = repo(M, []); g('rm', '-q', 'app/tests/a.test.cjs'); g('commit', '-qm', 'pr');
  const r = ratchet(d); assert.equal(r.code, 1); assert.match(r.out, /Usunięto\/przeniesiono plik testu/);
});

test('Wpływ: sama dokumentacja i kod Android = żaden test G2 nie jest potrzebny, każdy z powodem', () => {
  const w = impact({ 'docs/X.md': 'nowe', 'app/android/A.java': '//' });
  assert.equal(w.pelna, false); assert.deepEqual(sel(w), []); assert.deepEqual(skip(w), ['ekran-ui-check.cjs', 'raport-ui-check.cjs']);
  assert.ok(w.pominiete.every(p => /dokumentacja/.test(p.powod) && /android/.test(p.powod)), JSON.stringify(w.pominiete));
});
test('Wpływ: plik jednego ekranu = tylko testy tej strony; link <a href> i komentarz HTML nie są wczytaniem', () => {
  const w = impact({ 'app/www/ekran.js': '//zmiana' });
  assert.deepEqual(sel(w), ['ekran-ui-check.cjs']); assert.deepEqual(skip(w), ['raport-ui-check.cjs']);
  assert.match(w.pominiete[0].powod, /ekran\.js.*nie są wczytywane przez inspekcje\/index\.html/);
  assert.ok(!w.strony['index.html'].includes('inspekcje/index.html') && !w.strony['index.html'].includes('stary.js'));
});
test('Wpływ: moduł wspólny (moduly/) wczytywany przez obie strony = testy obu stron', () => {
  const w = impact({ 'moduly/m/m.js': '//zmiana' });
  assert.deepEqual(sel(w), ['ekran-ui-check.cjs', 'raport-ui-check.cjs']); assert.equal(w.zmiany[0].klasa, 'wspólne');
});
test('Wpływ: dane formularza (ppm.js) = lista dotkniętych inspekcji; zmiana funkcji w ppm.js = wszystkie', () => {
  let w = impact({ 'app/www/ppm.js': PPM('Zimny 2') });
  assert.equal(w.zmiany[0].klasa, 'dane formularza'); assert.deepEqual(w.inspekcje, ['EFA-INS-002']); assert.ok(sel(w).includes('raport-ui-check.cjs'));
  w = impact({ 'app/www/ppm.js': PPM('Zimny').replace('return 1', 'return 2') });
  assert.equal(w.inspekcje, null, 'kod (nie dane) w ppm.js = wszystkie inspekcje');
  const priv = f => `(function(w){ function alive(r){ return ${f}; }\n w.OEST_PPM = {\n  tasks: [ { id: 'EFA-INS-001', form: 'a' } ],\n  forms: { a: { slots: [] } },\n  stage(r){ return alive(r); } }; })(window);`;
  w = impact({ 'app/www/ppm.js': priv('false') }, 'pull_request', (d, g) => { write(d, { 'app/www/ppm.js': priv('true') }); g('commit', '-qam', 'prywatna'); g('branch', '-f', 'main'); });
  assert.equal(w.inspekcje, null, 'zmiana prywatnej funkcji (niewidoczna w eksporcie) = wszystkie inspekcje');
  w = impact({ 'app/www/ppm.js': PPM('Zimny').replace("forms: {", "forms: { wspolne: { rooms: ['B2'] },") });
  assert.equal(w.inspekcje, null, 'zmiana formularza bez zadania o tej nazwie (dane wspólne, np. plantRooms) = wszystkie inspekcje');
});
