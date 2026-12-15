'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Q = require('../www/questions-core.js');
const { createRepository } = require('../www/questions-store.js');

/* backend na pamięci jak w nap003: zapis (put) i odczyt bez zapisu */
function backendPamieci() {
  const wiersze = new Map();
  return {
    async read(owner) { return wiersze.has(owner) ? wiersze.get(owner) : null; },
    async update(owner, fn) { const dane = fn(wiersze.get(owner) || null); wiersze.set(owner, dane); return dane; }
  };
}

function repo(b, owner = 'konto-1') {
  return createRepository({ backend: b, owner: () => owner, ppm: { tasks: [], forms: {} } });
}

const SEC = { id: 'sec-1', name: 'Zawory', parentId: '', order: 0 };
const pytanie = (id, section) => ({ id, section, text: 'Czy zawór jest otwarty?', type: 'pass', status: 'approved', source: 'konto-1', tags: [], reasons: [], ok: 'Tak', fail: 'Nie' });
const kopia = (owner, questions, sections = [SEC]) => ({ owner, schema: Q.SCHEMA, version: 1, revision: 0, sections, questions, selections: {}, scaleLabels: Q.empty().scaleLabels });
/* stan bazowy z tym samym działem (ten sam nazwa/rodzic) – import przepina sekcje na istniejące id */
async function zDzikiem(r) { await r.change(s => { s.sections.push({ ...SEC }); }); }

test('import kopii: to samo zatwierdzone pytanie z dwóch urządzeń (inne id) nie trafia do banku dwa razy', async () => {
  const r = repo(backendPamieci());
  await zDzikiem(r);
  await r.importBackup(kopia('konto-1', [pytanie('a1', 'sec-1'), pytanie('a2', 'sec-1')]), false);
  assert.strictEqual((await r.read()).questions.length, 2);
  await r.importBackup(kopia('konto-1', [pytanie('b1', 'sec-1'), pytanie('b2', 'sec-1')]), false);
  assert.strictEqual((await r.read()).questions.length, 2);
});

test('import kopii: propozycja o tej samej treści nadal nie duplikuje się (jak dotąd)', async () => {
  const r = repo(backendPamieci());
  await zDzikiem(r);
  const prop = (id) => Object.assign(pytanie(id, 'sec-1'), { status: 'proposal' });
  await r.importBackup(kopia('konto-1', [prop('p1')]), false);
  await r.importBackup(kopia('konto-1', [prop('p2')]), false);
  assert.strictEqual((await r.read()).questions.length, 1);
});

test('import kopii: pytanie o innej treści w tym samym dziale zostaje', async () => {
  const r = repo(backendPamieci());
  await zDzikiem(r);
  await r.importBackup(kopia('konto-1', [pytanie('a1', 'sec-1')]), false);
  await r.importBackup(kopia('konto-1', [Object.assign(pytanie('b1', 'sec-1'), { text: 'Czy pompa działa?' })]), false);
  assert.strictEqual((await r.read()).questions.length, 2);
});
