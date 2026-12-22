// Dysk i baza w pamięci do testów synchronizacji: ten sam „Dysk" dla kilku urządzeń, każde z własną bazą stanu i danymi.
const S = require('../../moduly/synchronizacja/synchronizacja.js');
function dysk() {
  const pliki = new Map(); let nr = 0, czas = 0;
  const log = { upload: [], update: [], remove: [] };
  const meta = f => ({ id: f.id, name: f.name, mimeType: f.mimeType, modifiedTime: String(f.czas), md5Checksum: S.stabilny(f.tresc).length + ':' + f.czas, size: String(f.tresc.length) });
  const dodaj = (rodzic, name, tresc, mimeType, props) => { const f = { id: 'f' + (++nr), rodzic, name, tresc, mimeType: mimeType || 'application/json', props: props || {}, czas: ++czas }; pliki.set(f.id, f); return f; };
  return {
    pliki, log, dodaj, ready: async () => true, background: fn => fn(),
    ensureFolder: async (name, rodzic) => meta([...pliki.values()].find(f => f.rodzic === rodzic && f.name === name) || dodaj(rodzic, name, '', 'application/vnd.google-apps.folder')),
    listFiles: async rodzic => [...pliki.values()].filter(f => f.rodzic === rodzic).map(meta),
    downloadFile: async id => { const f = pliki.get(id); if (!f) throw Error('http404'); return new TextEncoder().encode(f.tresc); },
    uploadFile: async (rodzic, name, blob, props) => { const f = dodaj(rodzic, name, await blob.text(), undefined, props); log.upload.push(name); return meta(f); },
    updateFile: async (id, blob, name) => { const f = pliki.get(id); f.tresc = await blob.text(); if (name) f.name = name; f.czas = ++czas; log.update.push(f.name); return meta(f); },
    findFile: async (rodzic, name, props) => { const f = [...pliki.values()].find(x => (!rodzic || x.rodzic === rodzic) && Object.keys(props || {}).every(k => x.props[k] === props[k])); return f ? meta(f) : null; },
    removeFile: async id => { log.remove.push(pliki.get(id) && pliki.get(id).name); pliki.delete(id); }
  };
}
function bazaWPamieci() {
  const m = new Map();
  const db = { transaction() { const t = { objectStore: () => ({ get: k => ({ result: m.has(k) ? structuredClone(m.get(k)) : undefined }), put: (v, k) => { m.set(k, structuredClone(v)); } }) }; setImmediate(() => t.oncomplete && t.oncomplete()); return t; } };
  return () => Promise.resolve(db);
}
function urzadzenie(G, dane, opcje) {
  let teraz = Date.UTC(2026, 11, 7, 10, 0, 0);
  const api = S.create({ konto: () => 'konto@test', baza: bazaWPamieci(), teraz: () => teraz, pozniej: () => 0, przestan: () => {}, zmienione: () => {}, google: () => G, urzadzenie: async () => ({ wolne: null, calkowite: null, taryfowa: false }) });
  const ad = Object.assign({ odczyt: async () => structuredClone(dane), zapis: async z => { Object.keys(z).forEach(k => { if (z[k] === null) delete dane[k]; else dane[k] = z[k]; }); } }, opcje || {});
  api.zarejestruj('test', ad);
  return { dane, sync: async () => { teraz += 31000; await api.teraz(); }, czas: ms => { teraz += ms; } };
}
const plikiMagazynu = G => [...G.pliki.values()].filter(f => /^test\./.test(f.name)).map(f => f.name).sort();
module.exports = { S, dysk, urzadzenie, plikiMagazynu };