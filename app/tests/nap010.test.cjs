// nap010: osierocony plik (zdjęcie skasowane w trakcie wysyłki) – nieudane kasowanie na Dysku nie jest połykane:
// synchronizacja kończy się błędem i nie zapisuje lastSync, a plik czeka na ponowne kasowanie w następnej synchronizacji.
const test = require('node:test');
const assert = require('node:assert');
const Z = require('../../moduly/zdjecia/zdjecia.js');
const MB = 1024 * 1024;

function fakeStore() {
  const rows = new Map(); let saved = {}, n = 0; const clock = { t: Date.UTC(2026, 10, 1, 10) };
  const deps = {
    db: { all: async () => [...rows.values()].map(x => ({ ...x })), get: async id => rows.has(id) ? { ...rows.get(id) } : undefined, put: async r => { rows.set(r.id, { ...r }); }, del: async id => { rows.delete(id); } },
    settings: { load: () => saved, save: s => { saved = s; } },
    compress: async file => ({ blob: { size: file.size, type: 'image/jpeg' }, width: 10, height: 10 }),
    wifi: () => true, now: () => (clock.t += 1000), id: () => 'p' + (++n)
  };
  return { store: Z.createStore(deps), rows, getSettings: () => saved };
}
function fakeDrive() {
  const files = new Map(); let n = 0;
  return { files, ensureFolder: async (name, parent) => { const key = parent + '/' + name; if (!files.has(key)) files.set(key, { id: 'f' + (++n) }); return files.get(key); },
    upload: async (parent, name) => { const id = 'u' + (++n); files.set(id, { parent, name }); return { id }; },
    remove: async id => { files.delete(id); } };
}
const photosOn = d => [...d.files.values()].filter(f => f.name); // pliki (foldery w fakeDrive mają tylko id)

test('nap010: nieudane kasowanie osieroconego pliku wychodzi błędem, a następna synchronizacja kasuje go ponownie', async () => {
  const { store, getSettings } = fakeStore();
  const s = await store.save({ size: MB }, { category: 'ATS', code: 'ATS-1', when: new Date(2026, 10, 8, 9, 0) });
  const d = fakeDrive(), up = d.upload, rm = d.remove; let udane = false;
  d.upload = async (...a) => { const r = await up(...a); await store.remove(s.id); return r; }; // zdjęcie skasowane w trakcie wysyłki: plik zostaje osierocony
  d.remove = async id => { if (!udane) throw Error('NETWORK_LOST'); return rm(id); };
  await assert.rejects(store.sync(d), /NETWORK_LOST/, 'błąd kasowania osierotki jest widoczny, nie połykany');
  assert.ok(!getSettings().lastSync, 'lastSync zapisany tylko po udanej synchronizacji');
  assert.strictEqual(photosOn(d).length, 1, 'plik nadal na Dysku: kasowanie nie dotarło');
  udane = true;
  assert.strictEqual((await store.sync(d)).sent, 0);
  assert.strictEqual(photosOn(d).length, 0, 'ponowna próba kasuje osierocony plik w następnej synchronizacji');
});