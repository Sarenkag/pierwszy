// nap005: raport bez PDF nie przerywa wysyłki pozostałych raportów w kolejce (moduly/raporty, sync od najstarszych).
const test = require('node:test');
const assert = require('node:assert');
const R = require('../../moduly/raporty/raporty.js');

function setup() {
  const db = new Map();
  const store = R.createStore({
    db: { get: async id => db.get(id), put: async r => { db.set(r.id, structuredClone(r)); }, del: async id => { db.delete(id); }, all: async () => [...db.values()].map(r => structuredClone(r)) },
    owner: () => 'greg@example.com', now: () => Date.parse('2026-12-15T10:00:00Z')
  });
  const files = new Map(), folders = new Map();
  let n = 0;
  const drive = {
    ensureFolder: async (name, parent) => { const k = (parent || 'root') + '/' + name; if (!folders.has(k)) folders.set(k, 'f' + (++n)); return { id: folders.get(k) }; },
    find: async (parent, name) => { for (const [id, f] of files) if (f.parent === parent && f.name === name) return { id }; return null; },
    upload: async (parent, name, blob) => { const id = 'd' + (++n); files.set(id, { parent, name, blob }); return { id }; },
    update: async (id, blob, name) => { const f = files.get(id); if (!f) throw Error('GOOGLE_HTTP_404'); f.blob = blob; if (name) f.name = name; return { id }; }
  };
  return { store, db, drive, files };
}
const bytes = fill => new Uint8Array(100).fill(fill);
const rep = (name, extra = {}) => Object.assign({ name, docx: bytes(1), pdf: bytes(2), folder: ['Tower B', 'Flushing'] }, extra);

test('raport bez PDF czeka na telefonie, a starszy taki raport nie blokuje wysyłki kolejnych w kolejce', async () => {
  const t = setup();
  const bezPdf = await t.store.save(rep('STARY 08112026', { pdf: null, key: 'stary' })); // starszy (at 0) w kolejce od najstarszych
  await t.store.save(rep('NOWY 09112026', { key: 'nowy' }));
  const r = await t.store.sync(t.drive);
  assert.deepStrictEqual(r.failed, [{ id: bezPdf.id, name: 'STARY 08112026', error: 'REPORT_PDF' }], 'brak PDF: jawny błąd tego jednego raportu');
  assert.strictEqual(r.sent, 1, 'kolejka poszła dalej mimo raportu bez PDF');
  assert.deepStrictEqual([...t.files.values()].map(f => f.name).sort(), ['NOWY 09112026.docx', 'NOWY 09112026.json', 'NOWY 09112026.pdf'], 'młodszy raport wysłany na Dysk');
  const stary = t.db.get(bezPdf.id), nowy = await t.store.get((await t.store.list()).find(x => x.name === 'NOWY 09112026').id);
  assert.strictEqual(stary.docx.length, 100, 'raport bez PDF zostaje na telefonie');
  assert.strictEqual(nowy.dirty, false);
  assert.deepStrictEqual((await t.store.stats()).pending, 1);
});
