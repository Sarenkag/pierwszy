// Testy ratchetu R23 (liczba sprawdzeń i podział pliku testu): „Ratchet R23: zmieniony test z mniejszą liczbą sprawdzeń…” i „Ratchet R23 przy podziale pliku testu…”; podzielone z gate.test.cjs dla szybkości.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawnSync, execFileSync } = require('node:child_process');
const { Q, run, tmp, write, www, REJESTR, g1, project, gate, statusOf, mapa, DOM, zasadaFail, fakePw, repo, M, ratchet, WPLYW, PPM, appRepo, impact, sel, skip, slow, g2project, g2run } = require('./pomoc-bramki.cjs');

test('Ratchet R23: zmieniony test z mniejszą liczbą sprawdzeń (usunięte albo zakomentowane) → FAIL; tyle samo albo więcej, razem ze zmianą apki → PASS', () => {
  const baza = "// typ image/* dozwolony\nconst t = 'a/*b';\nassert.equal(a, 1);\nassert.match(b, /x/);\nif (!c) throw Error('c');\n";
  for (const [nowy, kod] of [
    ["assert.equal(a, 1);\nif (!c) throw Error('c');\n", 1],
    ["assert.equal(a, 1);\n// assert.match(b, /x/);\nif (!c) throw Error('c');\n", 1],
    ["assert.equal(a, 1);\nassert.match(b, /x/);\n", 1],
    ["assert.equal(a, 2);\nassert.match(b, /y/);\nif (!c) throw new TypeError('c');\n", 0],
    [baza + "assert.ok(d);\n", 0],
    // „/*” w komentarzu // i w napisie nie zaczyna bloku: dopisany komentarz blokowy nie zmienia liczby
    [baza + "/* nowy komentarz */\n", 0],
    // sprawdzenie przeniesione do napisu albo zastąpione wpisem do tablicy błędów
    ["assert.equal(a, 1);\nconsole.log('assert.match(b, /x/)');\nif (!c) throw Error('c');\n", 1],
    ["assert.equal(a, 1);\nconsole.log(`x ${ok(b)} y`);\nif (!c) bad.push('c');\n", 0],
    // klamra w napisie wewnątrz ${…} nie kończy wyrażenia (przegląd Codex #157): reszta pliku dalej się liczy
    ["console.log(`${'{'}`);\n" + baza, 0],
    ["console.log(`${`n${'}'}`}`);\n" + baza.replace("assert.match(b, /x/);\n", ""), 1]
  ]) {
    const { d, g } = repo(M, []);
    write(d, { 'app/tests/a.test.cjs': baza }); g('add', '-A'); g('commit', '-qm', 'base2'); g('branch', '-f', 'main', 'HEAD');
    write(d, { 'app/tests/a.test.cjs': nowy, 'app/www/app.js': 'x = 1;' }); g('add', '-A'); g('commit', '-qm', 'pr');
    const r = ratchet(d); assert.equal(r.code, kod, r.out); if (kod) assert.match(r.out, /mniej sprawdzeń niż na main \(3 → 2\)/);
  }
});
test('Ratchet R23 przy podziale pliku testu: każde sprawdzenie ze starego pliku bez zmian w nowych plikach i równa suma → PASS; usunięte, zmienione albo dodane sprawdzenie → FAIL, także gdy w innym pliku jedno przybędzie', () => {
  const T = 'app/tests/';
  const stary = "assert.equal(a, 1);\nassert.match(b, /x/);\nif (!c) throw Error('c');\nassert.ok(d);\n";
  for (const [teraz, nowe, kod] of [
    ["assert.equal(a, 1);\nassert.match(b, /x/);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\n" }, 0],
    ["assert.equal(a, 1);\n", { [T + 'b.test.cjs']: "assert.match(b, /x/);\n", [T + 'c.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\n" }, 0],
    ["assert.equal(a, 1);\nassert.match(b, /x/);\nassert.ok(e);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\n" }, 1],
    ["assert.equal(a, 1);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\nassert.ok(e);\n" }, 1],
    ["assert.equal(a, 1);\n", { [T + 'b.test.cjs']: "assert.match(b, /x/);\nassert.ok(e);\n", [T + 'c.test.cjs']: "if (!c) throw Error('c');\n" }, 1],
    ["assert.equal(a, 2);\nassert.match(b, /x/);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\n" }, 1],
    ["assert.equal(a, 1);\nassert.match(b, /x/);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('c');\nassert.ok(d);\nassert.ok(e);\n" }, 1],
    ["assert.equal(a, 1);\nassert.match(b, /x/);\n", { [T + 'b.test.cjs']: "if (!c) throw Error('d');\nassert.ok(d);\n" }, 1]
  ]) {
    const { d, g } = repo(M, []); write(d, { [T + 'a.test.cjs']: stary }); g('add', '-A'); g('commit', '-qm', 'base2'); g('branch', '-f', 'main', 'HEAD');
    write(d, { [T + 'a.test.cjs']: teraz, ...nowe }); g('add', '-A'); g('commit', '-qm', 'pr');
    const r = ratchet(d); assert.equal(r.code, kod, r.out); if (kod) assert.match(r.out, /podział testów/); else assert.match(r.out, /przeniesione bez zmian/);
  }
});
