// Testy ratchetu (ochrona kryteriów): od „Ratchet: bez zmian = PASS” do „Ratchet: nowy wpis w baseline → FAIL; usunięcie wpisu → PASS”; podzielone z gate.test.cjs dla szybkości.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync, execFileSync } = require('node:child_process');
const { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run } = require('./pomoc-bramki.cjs');

test('Ratchet: bez zmian = PASS', () => { const { d } = repo(M, ['X']); assert.equal(ratchet(d).code, 0); });
test('Ratchet: usunięcie testu z listy, zmiana passMarker, dłuższy limit, nowy wyjątek → FAIL', () => {
  for (const mod of [m => { m.node = []; }, m => { m.browser[0].passMarker = 'X'; }, m => { m.browser[0].timeoutSec = 5000; }, m => { m.allowedSkips = [{ id: 'app/tests/a.test.cjs#skip' }]; }]) {
    const { d, g } = repo(M, []); const m = JSON.parse(JSON.stringify(M)); mod(m);
    write(d, { 'quality/required-tests.json': JSON.stringify(m) }); g('commit', '-qam', 'pr');
    const r = ratchet(d); assert.equal(r.code, 1, r.out);
  }
});
test('Ratchet: zdjęcie testu przeglądarkowego tylko imiennie z cmsg zgody → PASS; bez zgody, inny plik albo test node → FAIL', () => {
  const Z = 'cmsg_01XEAk2s9PJV8mCFfCy1yHHT6cxQCTSpKBZDZSLV4aHJXi';
  for (const [mod, kod] of [
    [m => { m.browser = []; m.zdjeteZaZgoda = { zgoda: Z, browser: ['app/tests/x-ui-check.cjs'] }; }, 0],
    [m => { m.browser = []; m.zdjeteZaZgoda = { zgoda: 'tak', browser: ['app/tests/x-ui-check.cjs'] }; }, 1],
    [m => { m.browser = []; m.zdjeteZaZgoda = { zgoda: Z, browser: ['app/tests/inny-ui-check.cjs'] }; }, 1],
    [m => { m.node = []; m.zdjeteZaZgoda = { zgoda: Z, browser: ['app/tests/a.test.cjs'] }; }, 1],
    [m => { m.browser[0].timeoutSec = 5000; m.zdjeteZaZgoda = { zgoda: Z, browser: ['app/tests/x-ui-check.cjs'] }; }, 1],
    [m => { m.browser = []; m.zdjeteZaZgoda = [{ zgoda: Z, browser: ['app/tests/inny-ui-check.cjs'] }, { zgoda: Z, browser: ['app/tests/x-ui-check.cjs'] }]; }, 0],
    [m => { m.browser = []; m.zdjeteZaZgoda = [{ zgoda: Z, browser: [] }, { zgoda: 'tak', browser: ['app/tests/x-ui-check.cjs'] }]; }, 1]
  ]) {
    const { d, g } = repo(M, []); const m = JSON.parse(JSON.stringify(M)); mod(m);
    write(d, { 'quality/required-tests.json': JSON.stringify(m) }); g('commit', '-qam', 'pr');
    const r = ratchet(d); assert.equal(r.code, kod, JSON.stringify(m) + '\n' + r.out);
    if (!kod) assert.match(r.out, /zdjęty z obowiązkowych za zgodą cmsg_/);
  }
});
test('Ratchet: nowy wpis w baseline → FAIL; usunięcie wpisu → PASS', () => {
  let { d, g } = repo(M, ['X']);
  write(d, { 'quality/baselines/architecture.json': JSON.stringify({ entries: [{ id: 'X' }, { id: 'Y' }] }) }); g('commit', '-qam', 'pr');
  assert.equal(ratchet(d).code, 1);
  ({ d, g } = repo(M, ['X', 'Y']));
  write(d, { 'quality/baselines/architecture.json': JSON.stringify({ entries: [{ id: 'X' }] }) }); g('commit', '-qam', 'pr');
  assert.equal(ratchet(d).code, 0);
});
