// Jeden zły raport nie zatrzymuje reszty kolejki (zadanie zr01, Grzegorz 15/12/2026): raport bez PDF czeka na telefonie,
// jest jawnie zgłoszony w wyniku synchronizacji, a nowsze raporty jadą na Dysk dalej (od najstarszych, jak zawsze).
const test = require('node:test');
const assert = require('node:assert');
const R = require('../../moduly/raporty/raporty.js');
const MB = 1024 * 1024;

function setup(o = {}) {
  const db = new Map();
  let owner = 'greg@example.com', clock = Date.parse('2026-11-08T10:00:00Z');
  const store = R.createStore({
    db: { get: async id => db.get(id), put: async r => { db.set(r.id, structuredClone(r)); }, del: async id => { db.delete(id); }, all: async () => [...db.values()].map(r => structuredClone(r)) },
    owner: () => owner, now: () => (clock += 1000), limits: o.limits
  });
  const files = new Map(), folders = new Map(), log = [];
  let n = 0;
  const drive = {
    ensureFolder: async (name, parent) => { const k = (parent || 'root') + '/' + name; if (!folders.has(k)) folders.set(k, 'f' + (++n)); return { id: folders.get(k) }; },
    find: async (parent, name) => { for (const [id, f] of files) if (f.parent === parent && f.name === name) return { id }; return null; },
    upload: async (parent, name, blob) => { const id = 'd' + (++n); files.set(id, { parent, name, blob, v: 1 }); log.push('upload ' + name); return { id }; },
    update: async (id, blob, name) => { const f = files.get(id); if (!f) throw Error('GOOGLE_HTTP_404'); f.blob = blob; f.v++; if (name) f.name = name; log.push('update ' + f.name); return { id }; }
  };
  drive.list = async parent => [...folders].filter(([k]) => k.startsWith(parent + '/')).map(([k, id]) => ({ id, name: k.slice(parent.length + 1), mimeType: 'application/vnd.google-apps.folder' })).concat([...files].filter(([, f]) => f.parent === parent).map(([id, f]) => ({ id, name: f.name, mimeType: f.blob.type })));
  drive.download = async id => { if (!files.has(id)) throw Error('GOOGLE_HTTP_404'); return new Uint8Array(await files.get(id).blob.arrayBuffer()); };
  return { store, db, drive, files, folders, log, setOwner: v => { owner = v; } };
}
const bytes = (mb, fill = 1) => new Uint8Array(Math.round(mb * MB)).fill(fill);
const rep = (name, extra = {}) => Object.assign({ name, docx: bytes(0.6), pdf: bytes(0.7), folder: ['Tower B', 'Taps/Shower Flushing'] }, extra);

test('raport bez PDF nie blokuje kolejki: jedzie dalej, brakujący zostaje na telefonie i jest w wyniku', async () => {
  const t = setup();
  await t.store.save(rep('Bez PDF 15122026', { pdf: null })); // najstarszy
  await t.store.save(rep('Drugi 15122026'));
  await t.store.save(rep('Trzeci 15122026'));
  const r = await t.store.sync(t.drive);
  assert.strictEqual(r.sent, 2, 'dwa nowsze raporty wysłane mimo pierwszego');
  const bezPdf = [...t.db.values()].find(x => x.name === 'Bez PDF 15122026');
  assert.deepStrictEqual(r.failed, [{ id: bezPdf.id, name: 'Bez PDF 15122026', error: 'REPORT_PDF' }]);
  assert.strictEqual(t.files.size, 6, 'na Dysku dwa raporty po trzy części');
  assert.ok([...t.files.values()].every(f => f.name.indexOf('Bez PDF 15122026') < 0), 'raport bez PDF nie ma części na Dysku');
  const rec = await t.store.get(bezPdf.id);
  assert.ok(rec.dirty && !rec.driveId, 'zostaje na telefonie bez zmian');
  assert.strictEqual((await t.store.stats()).pending, 1);
});

test('po powstaniu PDF kolejny synchronizacja wysyła zablokowany raport', async () => {
  const t = setup();
  await t.store.save(rep('Bez PDF 15122026', { pdf: null }));
  await t.store.save(rep('Drugi 15122026'));
  await t.store.sync(t.drive);
  await t.store.save(rep('Bez PDF 15122026', { pdf: bytes(0.7) })); // PDF powstał
  const r = await t.store.sync(t.drive);
  assert.strictEqual(r.sent, 1);
  assert.deepStrictEqual(r.failed, []);
  assert.strictEqual(t.files.size, 6, 'oba raporty mają już trzy części na Dysku');
  assert.ok([...t.files.values()].some(f => f.name === 'Bez PDF 15122026.pdf'), 'wszystkie trzy części na Dysku');
  assert.strictEqual((await t.store.stats()).pending, 0);
});