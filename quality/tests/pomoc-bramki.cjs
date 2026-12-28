'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync, execFileSync } = require('node:child_process');
const Q = path.resolve(__dirname, '..');
const run = (script, args, cwd, env) => { const p = spawnSync(process.execPath, [path.join(Q, script), ...args], { cwd: cwd || Q, encoding: 'utf8', env: env ? { ...process.env, ...env } : process.env }); return { code: p.status, out: (p.stdout || '') + (p.stderr || '') }; };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'oest-qg-'));
const write = (root, files) => { for (const [f, c] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), c); } };

// ---------- G1: architektura ----------
function www(extraIndex = '', extraFiles = {}) {
  const d = tmp();
  write(d, {
    'index.html': `<section class="view" id="v-home"></section><script src="moduly/a/a.js"></script><script src="app.js"></script>${extraIndex}`,
    'inspekcje/index.html': `<script src="../moduly/a/a.js"></script>`,
    'moduly/a/a.js': `(function(w){ w.OESTA = { x: 1 }; })(window);`,
    'app.js': `(function(w){ w.OESTApp = { go(){ return w.OESTA.x; } }; })(window); // tekst "OESTNic" w napisie to nie użycie`,
    // zasady (quality/zasady.cjs): mapa ekranów (ekran home już w Ionic/Vue), szkielet Ionic – jedyna obsługa Wstecz Androida
    'moduly/ekrany/ekrany.json': JSON.stringify({ ekrany: [{ id: 'home', rodzic: null, pudelko: 'v-home', pl: 'Główny', en: 'Home' }] }),
    'moduly/szkielet/lib/szkielet.js': '/* paczka szkieletu (Vite) */',
    'moduly/szkielet/src/ekrany/index.js': "import Glowny from './Glowny.vue'; export const EKRANY_VUE = { home: Glowny };",
    ...extraFiles
  });
  return d;
}
// rejestr „jedno miejsce” próbki: historia zakazana poza szkieletem (paczka lib nie jest skanowana); lista zastanych zasad osobno (zbaseline)
const REJESTR = { rzeczy: [
  { rzecz: 'historia', opis: 'historia', wzory: ['\\bhistory\\s*\\.\\s*(?:pushState|replaceState|back|go)\\s*\\(', '["\']popstate["\']'], wlasciciele: [] },
  { rzecz: 'okno-przegladarki', opis: 'window.open', wzory: ['\\b(?:window|w|g|self|globalThis)\\s*\\.\\s*open\\s*\\(', '\\b(?:window|w|g|self|globalThis)\\s*\\[\\s*["\']open["\']\\s*\\]'], wlasciciele: [] }
], kluczeWlasciciele: {} };
const g1 = (d, baseline, zbaseline, rejestr) => {
  const b = path.join(d, 'baseline.json'), zb = path.join(d, 'zasady.json'), rj = path.join(d, 'rejestr.json');
  fs.writeFileSync(b, JSON.stringify({ entries: (baseline || []).map(id => ({ id })) }));
  fs.writeFileSync(zb, JSON.stringify({ entries: (zbaseline || []).map(e => typeof e === 'string' ? { id: e } : e) }));
  fs.writeFileSync(rj, typeof rejestr === 'string' ? rejestr : JSON.stringify(rejestr || REJESTR));
  return run('check-architecture.cjs', ['--www', d, '--baseline', b, '--baseline-zasady', zb, '--rejestr', rj, '--json', path.join(d, 'out.json')]);
};

// ---------- G0/G2: runner PASS / FAIL / SKIPPED / NOT RUN ----------
function project(manifest, files) {
  const d = tmp(); write(d, { 'quality/required-tests.json': JSON.stringify(manifest), ...files }); fs.mkdirSync(path.join(d, 'app/tests'), { recursive: true }); return d;
}
const gate = (d, part, env) => { const out = path.join(d, 'r.json'); const r = run('run-gate.cjs', ['--root', d, '--part', part, '--out', out], undefined, env); return { ...r, json: JSON.parse(fs.readFileSync(out, 'utf8')) }; };
const statusOf = (j, f) => j.results.find(r => r.id === f).status;

// ---------- G1: zasady architektury (docs/ZASADY.md, quality/zasady.cjs) – próbki z celowym błędem (R24) ----------
const mapa = ekrany => JSON.stringify({ ekrany });
const DOM = { id: 'home', rodzic: null, pudelko: 'v-home', pl: 'Główny', en: 'Home' };
const zasadaFail = (r, re) => { assert.equal(r.code, 1, r.out); assert.match(r.out, re); assert.match(r.out, /G1 FAIL/); };

// udawany Playwright do testów bramki: launch() daje przeglądarkę, której strona może zgłosić błąd w konsoli (page.blad())
function fakePw(d, { launchFail = false } = {}) {
  const f = path.join(d, 'fake-pw.cjs');
  fs.writeFileSync(f, `
    function page(){ const h = {}; const p = { on(n, cb){ (h[n] = h[n] || []).push(cb); }, url: () => 'http://127.0.0.1:9/index.html', context: () => c,
      blad(t){ (h.console || []).forEach(cb => cb({ type: () => 'error', text: () => t, location: () => ({ url: 'http://127.0.0.1:9/app.js', lineNumber: 7 }) })); },
      wyjatek(t){ (h.pageerror || []).forEach(cb => cb(new Error(t))); },
      siec(u){ (h.console || []).forEach(cb => cb({ type: () => 'error', text: () => 'Failed to load resource: net::ERR_FAILED', location: () => ({ url: u, lineNumber: 0 }) })); } };
      return p; }
    const c = { pages: () => [], on(){}, route: async () => {}, newPage: async () => page() };
    module.exports = { chromium: { launch: async () => { ${launchFail ? "throw new Error('Executable doesn\\'t exist at /x/chrome');" : ''} return { newContext: async () => c, newPage: async () => page(), close: async () => {} }; } } };`);
  return { OEST_PLAYWRIGHT_PATH: f };
}

// ---------- ochrona kryteriów (ratchet) ----------
function repo(manifest, baseline) {
  const d = tmp(), g = (...a) => execFileSync('git', a, { cwd: d, stdio: 'ignore' });
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@t'); g('config', 'user.name', 't');
  write(d, { 'quality/required-tests.json': JSON.stringify(manifest), 'quality/baselines/architecture.json': JSON.stringify({ entries: baseline.map(id => ({ id })) }), 'app/tests/a.test.cjs': '' });
  g('add', '-A'); g('commit', '-qm', 'base'); g('checkout', '-qb', 'pr');
  return { d, g };
}
const M = { node: [{ file: 'app/tests/a.test.cjs' }], browser: [{ file: 'app/tests/x-ui-check.cjs', passMarker: 'X PASS', timeoutSec: 900 }], allowedSkips: [] };
const ratchet = d => run('check-ratchet.cjs', ['--root', d, '--base', 'main']);

// ---------- analiza wpływu zmian (krok 2, tryb „tylko-raport”) ----------
const WPLYW = { tryb: 'tylko-raport', strony: ['index.html', 'inspekcje/index.html'], testy: { 'app/tests/ekran-ui-check.cjs': ['index.html'], 'app/tests/raport-ui-check.cjs': ['inspekcje/index.html'] }, zasobyDynamiczne: {}, pelnaRegresja: ['quality/**', '.github/**', 'app/package.json'], dokumentacja: ['docs/**', '**/*.md'], android: ['app/android/**'] };
const PPM = f => `window.OEST_PPM = { tasks: [ { id: 'EFA-INS-001', form: 'a' }, { id: 'EFA-INS-002', form: 'b' } ], forms: { a: { slots: [['Kran', 'hot']] }, b: { slots: [['${f}', 'cold']] } }, due() { return 1; } };`;
function appRepo() {
  const d = tmp(), g = (...a) => execFileSync('git', a, { cwd: d, stdio: 'ignore' });
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@t'); g('config', 'user.name', 't');
  write(d, {
    'quality/wplyw.json': JSON.stringify(WPLYW), 'quality/required-tests.json': JSON.stringify({ node: [], browser: [{ file: 'app/tests/ekran-ui-check.cjs' }, { file: 'app/tests/raport-ui-check.cjs' }], allowedSkips: [] }),
    'app/www/index.html': '<link rel="stylesheet" href="theme.css"><script src="moduly/m/m.js"></script><script src="ppm.js"></script><script src="ekran.js"></script><a href="inspekcje/index.html">PPM</a><!-- <script src="stary.js"></script> -->',
    'app/www/inspekcje/index.html': '<script src="../moduly/m/m.js"></script><script src="../ppm.js"></script><script src="form.js"></script><a href="../index.html">Wstecz</a>',
    'app/www/theme.css': '', 'app/www/ekran.js': '', 'app/www/sierota.js': '', 'app/www/ppm.js': PPM('Zimny'),
    'moduly/m/m.js': '', 'app/www/moduly/m/m.js': '', 'inspekcje/form.js': '', 'app/www/inspekcje/form.js': '',
    'app/tests/ekran-ui-check.cjs': '', 'app/tests/raport-ui-check.cjs': "require('./pomoc.cjs')", 'app/tests/pomoc.cjs': '', 'app/tests/a.test.cjs': '',
    'docs/X.md': '', 'app/android/A.java': ''
  });
  g('add', '-A'); g('commit', '-qm', 'base'); g('checkout', '-qb', 'pr');
  return { d, g };
}
// zmienia pliki, robi commit i zwraca wynik analizy
function impact(files, event = 'pull_request', prep) {
  const { d, g } = appRepo(); if (prep) prep(d, g); write(d, files); g('add', '-A'); g('commit', '-qm', 'pr', '--allow-empty');
  const out = path.join(d, 'w.json'), r = run('wplyw.cjs', ['--root', d, '--base', 'main', '--event', event, '--json', out]);
  assert.equal(r.code, 0, r.out); return JSON.parse(fs.readFileSync(out, 'utf8'));
}
const sel = w => w.wybrane.map(x => path.basename(x.test)).sort(), skip = w => w.pominiete.map(x => path.basename(x.test)).sort();

// ---------- G2 naraz (szybkość, 07/11/2026): te same testy, ten sam wynik, testy mierzące czas zawsze same ----------
const slow = (tag, ms) => `const fs=require('fs'),f=process.env.LOG;fs.appendFileSync(f,'start ${tag} '+Date.now()+'\\n');setTimeout(()=>{fs.appendFileSync(f,'end ${tag} '+Date.now()+'\\n');console.log('${tag} PASS')},${ms});`;
function g2project() {
  const m = { node: [], allowedSkips: [], browser: ['a', 'b', 'c'].map(x => ({ file: `app/tests/${x}-ui-check.cjs`, passMarker: `${x} PASS` })).concat([{ file: 'app/tests/czas-ui-check.cjs', passMarker: 'czas PASS', osobno: true }]) };
  return project(m, { 'app/www/inspekcje/index.html': '', 'app/www/ppm.js': '', 'app/tests/a-ui-check.cjs': slow('a', 700), 'app/tests/b-ui-check.cjs': slow('b', 700), 'app/tests/c-ui-check.cjs': "process.exit(3)", 'app/tests/czas-ui-check.cjs': slow('czas', 300) });
}
const g2run = (d, args) => { const out = path.join(d, 'r-' + Date.now() + '.json'), LOG = path.join(d, 'log.txt'); fs.writeFileSync(LOG, ''); const p = spawnSync(process.execPath, [path.join(Q, 'run-gate.cjs'), '--root', d, '--part', 'browser', '--out', out, ...args], { encoding: 'utf8', env: { ...process.env, ...fakePw(d), LOG } }); return { code: p.status, json: JSON.parse(fs.readFileSync(out, 'utf8')), log: fs.readFileSync(LOG, 'utf8').trim().split('\n').map(l => l.split(' ')).map(([e, t, ms]) => ({ e, t, ms: +ms })) }; };

module.exports = { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run };
