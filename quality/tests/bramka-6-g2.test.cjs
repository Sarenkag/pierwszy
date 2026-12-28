// Testy ratchetu mapy wpływu, podsumowania bramki, testów G2 (naraz i w częściach) i zasady IONIC: podzielone z gate.test.cjs dla szybkości.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync, execFileSync } = require('node:child_process');
const { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run } = require('./pomoc-bramki.cjs');

test('Ratchet: mapa wpływu może tylko poszerzać testy – zawężenie strony testu, nowy wzorzec dokumentacji, zmiana trybu → FAIL', () => {
  const W = { tryb: 'tylko-raport', strony: ['index.html'], testy: { 'app/tests/x-ui-check.cjs': ['index.html'] }, zasobyDynamiczne: {}, pelnaRegresja: ['quality/**'], dokumentacja: ['docs/**'], android: [] };
  const mods = [m => { m.testy['app/tests/x-ui-check.cjs'] = []; }, m => { m.dokumentacja.push('app/www/**'); }, m => { m.tryb = 'wybor'; }, m => { m.pelnaRegresja = []; }];
  for (const mod of mods) {
    const { d, g } = repo(M, []); write(d, { 'quality/wplyw.json': JSON.stringify(W) }); g('add', '-A'); g('commit', '-qm', 'mapa'); g('branch', '-f', 'main');
    const m = JSON.parse(JSON.stringify(W)); mod(m); write(d, { 'quality/wplyw.json': JSON.stringify(m) }); g('commit', '-qam', 'pr');
    const r = ratchet(d); assert.equal(r.code, 1, r.out); assert.match(r.out, /Mapa wpływu|tryb/);
  }
  const { d, g } = repo(M, []); write(d, { 'quality/wplyw.json': JSON.stringify(W) }); g('add', '-A'); g('commit', '-qm', 'mapa'); g('branch', '-f', 'main');
  const m = JSON.parse(JSON.stringify(W)); m.testy['app/tests/x-ui-check.cjs'].push('inspekcje/index.html'); write(d, { 'quality/wplyw.json': JSON.stringify(m) }); g('commit', '-qam', 'pr');
  assert.equal(ratchet(d).code, 0, 'poszerzenie zakresu jest dozwolone');
});
test('Podsumowanie: analiza wpływu to tylko informacja – „POMINIĘTY (wpływ)” i rozbieżność mapy nie zmieniają wyniku bramki', () => {
  const d = tmp(), ok = { status: 'PASS' };
  const res = (extra) => { write(d, {
    'lang.json': JSON.stringify({ ...ok, detail: '' }), 'node.json': JSON.stringify({ results: [] }), 'architecture.json': JSON.stringify({ ...ok, total: 0, baseline: 0, fresh: [], stale: [], zasady: { total: 0, byRule: {}, fresh: [], stale: [] } }),
    'ratchet.json': JSON.stringify({ ...ok, errors: [], warnings: [], notes: [] }),
    'browser.json': JSON.stringify({ results: [{ id: 'app/tests/x-ui-check.cjs', status: 'PASS', seconds: 40, wczytane: ['index.html', 'nowy.js'] }, ...extra] }),
    'wplyw.json': JSON.stringify({ tryb: 'tylko-raport', status: 'OK', base: 'abc', pelna: false, powodyPelnej: [], zmiany: [{ plik: 'docs/a.md', klasa: 'dokumentacja', powod: 'nie trafia do apki' }], wybrane: [], pominiete: [{ test: 'app/tests/x-ui-check.cjs', powod: 'zmiana nie dotyczy stron apki' }], zaleznosci: { 'app/tests/x-ui-check.cjs': ['index.html'] } })
  }); write(d, { 'm.json': JSON.stringify({ node: [], browser: [{ file: 'app/tests/x-ui-check.cjs' }] }) }); return run('summarize.cjs', [d, path.join(d, 'm.json')]); };
  let r = res([]);
  assert.equal(r.code, 0, r.out); assert.match(r.out, /POMINIĘTY \(wpływ\)/); assert.match(r.out, /Rozbieżność mapy.*nowy\.js/s); assert.match(r.out, /byłyby pominięte: 40 s/);
  r = res([{ id: 'app/tests/y-ui-check.cjs', status: 'FAIL', seconds: 1 }]);
  assert.equal(r.code, 1, 'FAIL testu nadal blokuje, niezależnie od analizy wpływu');
});

test('G2 naraz: wspólne testy idą jednocześnie, test „osobno” startuje dopiero po ich końcu; FAIL nadal = FAIL, kolejność wyników jak na liście', () => {
  const d = g2project(), r = g2run(d, []);
  const at = (e, t) => r.log.find(x => x.e === e && x.t === t).ms;
  assert.ok(at('start', 'b') < at('end', 'a'), 'a i b powinny iść naraz');
  assert.ok(at('start', 'czas') >= Math.max(at('end', 'a'), at('end', 'b')), 'test mierzący czas musi iść sam');
  assert.deepEqual(r.json.results.map(x => [path.basename(x.id), x.status]), [['a-ui-check.cjs', 'PASS'], ['b-ui-check.cjs', 'PASS'], ['c-ui-check.cjs', 'FAIL'], ['czas-ui-check.cjs', 'PASS']]);
  assert.equal(r.code, 1);
});
test('G2 w częściach: --grupa dzieli testy bez zgubienia żadnego; brak części = NOT RUN w podsumowaniu', () => {
  const d = g2project(), w = g2run(d, ['--grupa', 'wspolne']), c = g2run(d, ['--grupa', 'czas-ui-check.cjs']);
  assert.deepEqual(w.json.results.map(x => path.basename(x.id)), ['a-ui-check.cjs', 'b-ui-check.cjs', 'c-ui-check.cjs']);
  assert.deepEqual(c.json.results.map(x => path.basename(x.id)), ['czas-ui-check.cjs']);
  const s = tmp(), ok = { status: 'PASS' }, m = path.join(d, 'quality/required-tests.json');
  write(s, { 'lang.json': JSON.stringify({ ...ok, detail: '' }), 'node.json': JSON.stringify({ results: [] }), 'architecture.json': JSON.stringify({ ...ok, total: 0, baseline: 0, fresh: [], stale: [], zasady: { total: 0, byRule: {}, fresh: [], stale: [] } }), 'ratchet.json': JSON.stringify({ ...ok, errors: [], warnings: [], notes: [] }),
    'browser-wspolne.json': JSON.stringify({ results: w.json.results.filter(x => x.status === 'PASS') }) });
  let r = run('summarize.cjs', [s, m]); assert.equal(r.code, 1); assert.match(r.out, /czas-ui-check\.cjs \| ⚠️ NOT RUN/); assert.match(r.out, /c-ui-check\.cjs \| ⚠️ NOT RUN/);
  write(s, { 'browser-wspolne.json': JSON.stringify({ results: w.json.results.map(x => ({ ...x, status: 'PASS' })) }), 'browser-czas-ui-check.cjs.json': JSON.stringify(c.json) });
  r = run('summarize.cjs', [s, m]); assert.equal(r.code, 0, r.out); assert.match(r.out, /PASS 8 · FAIL 0 · SKIPPED 0 · NOT RUN 0/);
});

test('Podsumowanie: nowe naruszenie zasad (np. EKRANY) jest w raporcie z id i liczbami, wiersz zasad = FAIL', () => {
  const d = www('<section class="view" id="v-home"></section>'), r = g1(d);
  assert.equal(r.code, 1, r.out);
  const s = tmp(), ok = { status: 'PASS' }, m = path.join(tmp(), 'required-tests.json');
  fs.writeFileSync(m, JSON.stringify({ node: [], browser: [], allowedSkips: [] }));
  write(s, { 'lang.json': JSON.stringify({ ...ok, detail: '' }), 'node.json': JSON.stringify({ results: [] }), 'architecture.json': fs.readFileSync(path.join(d, 'out.json'), 'utf8'), 'ratchet.json': JSON.stringify({ ...ok, errors: [], warnings: [], notes: [] }), 'browser.json': JSON.stringify({ results: [] }) });
  const o = run('summarize.cjs', [s, m]);
  assert.equal(o.code, 1, o.out);
  assert.match(o.out, /Zasady R1–R26 \(EKRANY, JM, KOPIA, ZNACZNIK\) \| ❌ FAIL \| naruszeń 1 \{"EKRANY":1\}, nowe 1, nieaktualne wpisy 0: .*\[EKRANY\\\|sekcja-podwojna\\\|v-home\]/);
  assert.match(o.out, /Zależności modułów i kolejność skryptów \| ✅ PASS/);
});
test('Zasady IONIC: ekran poza Ionic/Vue, własny element/klasa, pole poza ion-item, radio zamiast ion-select, wyjątek bez „tak” → FAIL; czysty ekran Ionic → PASS', () => {
  const m = mapa([DOM, { id: 'keys', rodzic: 'home', pudelko: 'v-keys', pl: 'K', en: 'K' }]);
  zasadaFail(g1(www('<section class="view" id="v-keys"></section>', { 'moduly/ekrany/ekrany.json': m })), /IONIC\|ekran\|keys/);
  const ekran = t => www('', { 'moduly/szkielet/src/ekrany/Glowny.vue': '<template>' + t + '</template>' });
  assert.equal(g1(ekran('<div class="ion-padding"><ion-list><ion-item><ion-select label="Typ"></ion-select></ion-item></ion-list></div>')).code, 0);
  zasadaFail(g1(ekran('<button>x</button>')), /IONIC\|wlasny-element\|.*\|button/);
  zasadaFail(g1(ekran('<div class="moja"></div>')), /IONIC\|wlasna-klasa\|.*\|moja/);
  zasadaFail(g1(ekran('<ion-select></ion-select>')), /IONIC\|pole-poza-item/);
  zasadaFail(g1(ekran('<ion-item><ion-radio-group></ion-radio-group></ion-item>')), /IONIC\|pole-inne\|.*\|ion-radio-group/);
  zasadaFail(g1(ekran('<ion-item><ion-datetime></ion-datetime></ion-item>')), /IONIC\|data-poza-modal/);
  const bezZgody = www('', { 'moduly/szkielet/src/ekrany/Glowny.vue': '<template><div class="moja"></div></template>', 'quality/wyjatki-ionic.json': JSON.stringify({ wyjatki: [{ co: 'klasa:moja', powod: 'x', zgoda: '' }] }) });
  zasadaFail(g1(bezZgody), /IONIC\|wyjatek-bez-zgody/);
  const zZgoda = www('', { 'moduly/szkielet/src/ekrany/Glowny.vue': '<template><div class="moja"></div></template>', 'quality/wyjatki-ionic.json': JSON.stringify({ wyjatki: [{ co: 'klasa:moja', powod: 'x', zgoda: 'cmsg_' + 'A'.repeat(30) }] }) });
  const r = g1(zZgoda); assert.equal(r.code, 0, r.out);
});
