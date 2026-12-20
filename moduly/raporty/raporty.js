/* Moduł raportów (moduly/raporty) – archiwum na telefonie + Word, PDF i dane inspekcji na Dysku.
 *
 * Decyzja Grzegorza 24/11/2026 (zastępuje „na Dysk tylko Word” z 08/11):
 *  - mail dostaje Word + PDF; Dysk dostaje Word + PDF + JSON ze snap,
 *  - jeden raport = trzy pliki o tej samej nazwie bazowej; ponowna wysyłka nadpisuje wszystkie trzy,
 *  - folder: OEST App / Inspekcje / budynek / rodzaj inspekcji (Reactive: OEST App / Reactive), nazwa pliku jak raport („KOD DDMMRRRR.docx”),
 *  - na telefonie raporty (Word + PDF) bez limitu dni; po przekroczeniu 200 MB znikają najstarsze, i tylko te, które są już na Dysku;
 *    od 100 MB ostrzeżenie (jak w module zdjęć).
 *
 * Apka woła:  OESTRaporty.save({ key, at, name, docx, pdf, folder: [budynek, rodzaj], meta, snap })  – po wysłaniu maila (albo „Update”)
 *             OESTRaporty.setRec(id, true) / recovered()  – „Odzyskaj do edycji” i lista odzyskanych (etap 2c)
 *             OESTRaporty.sync(drive, { allowed })  – wysyła na Dysk raporty, których tam jeszcze nie ma albo które się zmieniły
 *             OESTRaporty.list() / get(id) / stats()
 *             OESTRaporty.zDysku(id) – pełna kopia z Dysku do lokalnej listy
 * Dysk jest podawany jako adapter { ensureFolder, find, upload, update, list(parentId), download(id) },
 * więc moduł zadziała w innej apce z innym dyskiem (ARCH-003).
 *
 * Zasady bezpieczeństwa danych:
 *  - raport bez potwierdzonych WSZYSTKICH trzech części na Dysku nigdy nie znika z telefonu,
 *  - przed utworzeniem nowego pliku szukamy w folderze pliku o tej samej nazwie (przerwa między wysłaniem a zapisem id
 *    nie robi duplikatu – ryzyko z docs/QUALITY.md, pkt 3),
 *  - plik na Dysku, którego już nie ma (404), jest tworzony od nowa.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OESTRaporty = api.createBrowser(root);
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  var N = function () { return globalThis.OESTNarzedzia || require('../narzedzia/narzedzia.js'); }; // moduly/narzedzia (daty, nazwy plików, DOCX)
  var D = function () { return globalThis.OESTDysk || require('../dysk/dysk.js'); }; // moduly/dysk (ścieżki folderów na Dysku)

  var MB = 1024 * 1024;
  var LIMITS = { phoneLimitMB: 200, warnMB: 100 };
  function complete(r) { return !!(r.driveId && r.drivePdfId && r.driveSnapId && !r.dirty); }

  // nazwy bezpieczne dla Androida i Dysku (jak w module zdjęć)
  function safe(s) { return N().nazwaPliku(s, 120); }
  function size(r) { return (r.docx ? r.docx.byteLength || r.docx.length || 0 : 0) + (r.pdf ? r.pdf.byteLength || r.pdf.length || 0 : 0); }
  // `at` bywa liczbą (ms) albo tekstem ISO: `<` na mieszanych typach daje NaN i cicho przepuszcza starszą wysyłkę
  function msAt(v) { var n = typeof v === 'number' ? v : Date.parse(v); return isNaN(n) ? NaN : n; }

  /* Co zrobić przy limicie: z telefonu znikają najstarsze (wg ostatniej zmiany), tylko z aktualną kopią na Dysku. */
  function plan(recs, lim) {
    lim = Object.assign({}, LIMITS, lim || {});
    var limit = lim.phoneLimitMB * MB, p = N().ponadLimit(recs, { wg: 'updated', limit: limit, rozmiar: function (r) { return r.bytes; }, zostaw: function (r) { return r.keep || !complete(r); } }); // moduly/narzedzia
    return { remove: p.usun, bytes: p.suma, over: p.suma > limit };
  }

  function stats(recs, lim) {
    lim = Object.assign({}, LIMITS, lim || {});
    var s = { count: recs.length, bytes: 0, pending: 0, onDrive: 0, limitMB: lim.phoneLimitMB, warnMB: lim.warnMB };
    recs.forEach(function (r) { s.bytes += r.bytes || 0; if (!complete(r)) s.pending++; else s.onDrive++; });
    s.warn = s.bytes >= lim.warnMB * MB;
    return s;
  }

  /* deps: { db: { get(id), put(rec), del(id), all() }, owner(), now(), limits?, onChange? } */
  function createStore(deps) {
    var syncing = null, lim = Object.assign({}, LIMITS, deps.limits || {}), rootId = '', rootOwner = '', adapter = deps.drive || null;
    function accountRoot() { if (rootOwner !== deps.owner()) { rootId = ''; rootOwner = deps.owner(); } }
    async function root(drive) { if (!rootId) rootId = await D().folder(drive, 'apka'); return rootId; } // folder „OEST App” (moduly/dysk)
    // zapisy do bazy po kolei (zapis nowej wersji, zwalnianie miejsca, wynik wysyłki na Dysk): równoległy zapis nie zostanie skasowany
    var serial = N().poKolei(); // zapis jeden po drugim (moduly/narzedzia)
    function now() { return new Date(deps.now ? deps.now() : Date.now()).toISOString(); }
    function emit() { if (deps.onChange) try { deps.onChange(); } catch (e) {} } // blad-ok: best-effort notification, a failing listener must not break the save
    // „gone” = raport zwolniony z telefonu (jest na Dysku): zostaje mały ślad z nazwą pliku i id na Dysku, żeby inny raport nie dostał tej nazwy
    async function mine(all) { var me = deps.owner(); return (await deps.db.all()).filter(function (r) { return r.owner === me && (all || !r.gone); }); }

    /* Zapis po wysłaniu / Update. Ten sam raport (to samo konto + nazwa) = ten sam wpis i ten sam plik na Dysku. */
    function save(rep) { return serial(function () { return saveNow(rep); }); }
    async function saveNow(rep) {
      var me = deps.owner();
      if (!me) throw Error('ACCOUNT_REQUIRED');
      var name = safe(rep && rep.name);
      if (!name) throw Error('REPORT_NAME');
      if (!rep.docx || !(rep.docx.byteLength || rep.docx.length)) throw Error('REPORT_DOCX');
      // tożsamość raportu = klucz od apki (np. id zadania Reactive); bez klucza – nazwa „KOD DDMMRRRR” (jedna inspekcja na dzień)
      var key = safe(rep.key) || name, id = me + '|' + key, old = await deps.db.get(id), t = now();
      // spóźniony zapis starszej wysyłki (np. ponowienie po błędzie) nie zastępuje nowszej wersji ani w telefonie, ani na Dysku
      if (old && rep.at && old.at && msAt(rep.at) < msAt(old.at)) return old;
      var folder = (rep.folder || []).map(safe).filter(Boolean);
      var rec = {
        id: id, owner: me, name: name, key: key, at: rep.at || (old && old.at) || 0,
        file: old && old.file && old.name === name && (old.folder || []).join('/') === folder.join('/') ? old.file : await freeFile(me, id, name, folder),
        folder: folder,
        docx: rep.docx, pdf: rep.pdf || null,
        meta: rep.meta || (old && old.meta) || {},
        // dane inspekcji do „Odzyskaj do edycji” (etap 2c): odpowiedzi, pola i odnośniki do zdjęć – bez plików, kilka KB
        keep: !!(old && old.keep), snap: rep.snap || (old && old.snap) || null, rec: old ? old.rec || 0 : 0,
        created: old ? old.created : t, updated: t, versions: old ? (old.versions || 1) + 1 : 1,
        driveId: old ? old.driveId || '' : '', drivePdfId: old ? old.drivePdfId || '' : '', driveSnapId: old ? old.driveSnapId || '' : '',
        driveName: old ? old.driveName || '' : '', driveFolder: old ? old.driveFolder || '' : '', dirty: true, synced: old ? old.synced || '' : ''
      };
      rec.bytes = size(rec);
      await deps.db.put(rec); emit();
      await enforceNow(); // limit telefonu pilnowany także bez Dysku (znikają tylko raporty z aktualną kopią na Dysku)
      return rec;
    }

    /* Dwa różne raporty o tej samej nazwie w tym samym folderze (np. dwa „REACTIVE Leak 08112026”) dostają osobne pliki: „nazwa (2).docx”. */
    async function freeFile(me, id, name, folder) {
      var taken = {}, where = folder.join('/');
      (await deps.db.all()).forEach(function (r) { if (r.owner === me && r.id !== id && (r.folder || []).join('/') === where) taken[r.file || r.name] = 1; });
      var f = name, n = 1;
      while (taken[f]) f = name + ' (' + (++n) + ')';
      return f;
    }

    function enforce() { return serial(enforceNow); }
    async function enforceNow() {
      var p = plan(await mine(), lim);
      for (var i = 0; i < p.remove.length; i++) {
        var r = await deps.db.get(p.remove[i]);
        if (r && !r.gone && complete(r)) await deps.db.put(Object.assign({}, r, { docx: null, pdf: null, gone: true, bytes: 0 }));
      }
      if (p.remove.length) emit();
      return p;
    }

    /* Wysyła na Dysk (od najstarszych) raporty bez kopii albo zmienione; potem pilnuje limitu telefonu. */
    function sync(drive, o) {
      o = o || {};
      if (syncing) return syncing;
      adapter = drive;
      accountRoot();
      syncing = (async function () {
        var me = deps.owner(), sent = 0, failed = [];
        function allowed() { return !o.allowed || o.allowed(); }
        var folderId = N().folderyDysku(drive, { id: function () { return root(drive); }, zapomnij: function () { rootId = ''; } }); // moduly/narzedzia
        var todo = (await mine()).filter(function (r) { return !complete(r); })
          .sort(function (a, b) { return a.updated < b.updated ? -1 : 1; });
        for (var i = 0; i < todo.length; i++) {
          if (deps.owner() !== me) return { skipped: 'account', sent: sent, failed: failed };
          if (!allowed()) return { skipped: 'network', sent: sent, failed: failed };
          var r = todo[i], base = r.file || r.name, file = base + '.docx', parent;
          // raport bez PDF czeka na telefonie do czasu, aż PDF powstanie: jeden taki raport nie blokuje kolejnych w kolejce
          if (!r.pdf || !(r.pdf.byteLength || r.pdf.length)) { failed.push({ id: r.id, name: r.name, error: 'REPORT_PDF' }); continue; }
          parent = await folderId(D().raport(r.folder));
          var parts = [
            { field: 'driveId', name: file, blob: toBlob(r.docx) },
            { field: 'drivePdfId', name: base + '.pdf', blob: toBlob(r.pdf, 'application/pdf') },
            { field: 'driveSnapId', name: base + '.json', blob: toBlob(JSON.stringify({ v: 1, key: r.key, name: r.name, file: base, folder: r.folder, at: r.at, meta: r.meta, snap: r.snap, created: r.created, updated: r.updated }), 'application/json') }
          ], ids = {};
          for (var j = 0; j < parts.length; j++) {
            if (deps.owner() !== me) return { skipped: 'account', sent: sent };
            if (!allowed()) return { skipped: 'network', sent: sent };
            var part = parts[j], up = null;
            if (r[part.field] && (!r.driveFolder || r.driveFolder === parent)) {
              try { up = await drive.update(r[part.field], part.blob, part.name); }
              catch (e) { if (!/404/.test(String(e && e.message))) throw e; }
            }
            if (!up) {
              var found = await drive.find(parent, part.name);
              up = found ? await drive.update(found.id, part.blob) : await drive.upload(parent, part.name, part.blob);
            }
            if (!up || !up.id) throw Error('REPORT_UPLOAD');
            ids[part.field] = up.id;
          }
          var stored = await serial(async function () {
            var fresh = await deps.db.get(r.id);
            if (!fresh || deps.owner() !== me) return false;
            if (fresh.versions !== r.versions) return false;
            Object.assign(fresh, ids); fresh.driveName = file; fresh.driveFolder = parent;
            fresh.dirty = false;
            fresh.synced = now();
            await deps.db.put(fresh); return true;
          });
          if (!stored) continue;
          sent++; emit();
        }
        if (!sent && failed.length) throw Error(failed[0].error); // gdy nic nie poszło, sync kończy się jawnym błędem jak dotąd; pominięte raporty są w wyniku w failed obok sent
        return { sent: sent, failed: failed };
      })().finally(function () {
        syncing = null;
        // limit telefonu także po błędzie / przerwie Dysku (chronione: raporty bez aktualnej kopii)
        return enforce().catch(function () {}).then(emit); // blad-ok: keeps the sync result visible, the cleanup can fail
      });
      return syncing;
    }

    function toBlob(bytes, type) { return typeof Blob !== 'undefined' ? new Blob([bytes], { type: type || N().DOCX }) : bytes; }

    async function driveList(drive) {
      drive = drive || adapter; if (!drive) throw Error('REPORT_DRIVE');
      adapter = drive;
      var me = deps.owner(); if (!me) throw Error('ACCOUNT_REQUIRED');
      accountRoot();
      var out = [];
      async function walk(parent, path) {
        var files = await drive.list(parent);
        if (deps.owner() !== me) throw Error('GOOGLE_ACCOUNT_MISMATCH');
        for (var i = 0; i < files.length; i++) {
          var f = files[i];
          if (f.mimeType === 'application/vnd.google-apps.folder') { await walk(f.id, path.concat(f.name)); continue; }
          if (!/\.json$/.test(f.name)) continue;
          var base = f.name.slice(0, -5), word = files.find(function (x) { return x.name === base + '.docx'; }), pdf = files.find(function (x) { return x.name === base + '.pdf'; });
          if (word && pdf) out.push({ id: 'drive:' + f.id, owner: me, name: base, file: base, folder: path, driveId: word.id, drivePdfId: pdf.id, driveSnapId: f.id, driveFolder: parent, driveOnly: true });
        }
      }
      // idą tylko „Inspekcje” i „Reactive”: w „OEST App” są też zdjęcia i backup, więc jego nie chodzimy (moduly/dysk)
      await walk(await D().folder(drive, 'inspekcje'), []);
      await walk(await D().folder(drive, 'reactive'), ['Reactive']);
      return out;
    }
    async function fromDrive(id, drive) {
      drive = drive || adapter; if (!drive) throw Error('REPORT_DRIVE');
      var me = deps.owner(), local = await deps.db.get(id), r;
      if (!me) throw Error('ACCOUNT_REQUIRED');
      if (local && local.owner === me && !local.gone) return local;
      var copies = await driveList(drive);
      r = copies.find(function (x) { return x.id === id || (local && local.owner === me && x.driveSnapId === local.driveSnapId); });
      if (!r) throw Error('REPORT_MISSING');
      var raw = await drive.download(r.driveSnapId), text = typeof raw === 'string' ? raw : new TextDecoder().decode(raw);
      var data = JSON.parse(text);
      if (data.v !== 1 || typeof data.key !== 'string' || !data.key || data.file !== r.file || !Array.isArray(data.folder) || data.folder.join('/') !== r.folder.join('/') || typeof data.name !== 'string') throw Error('REPORT_DATA');
      var docx = await drive.download(r.driveId), pdf = await drive.download(r.drivePdfId);
      if (!docx || !docx.byteLength || !pdf || !pdf.byteLength) throw Error('REPORT_DATA');
      return serial(async function () {
        if (deps.owner() !== me) throw Error('GOOGLE_ACCOUNT_MISMATCH');
        var key = me + '|' + data.key, current = await deps.db.get(key);
        if (current && !current.gone) return current;
        var rec = Object.assign({}, r, { id: key, key: data.key, name: data.name, at: data.at, meta: data.meta || {}, snap: data.snap || null, created: data.created, updated: data.updated, docx: docx, pdf: pdf, versions: current ? current.versions : 1, rec: current ? current.rec || 0 : 0, dirty: false, gone: false, driveOnly: false, synced: now() });
        rec.bytes = size(rec); await deps.db.put(rec); emit(); return rec;
      });
    }

    return {
      keep: function(id) { return serial(async function() { var r = await deps.db.get(id); if (!r || r.owner !== deps.owner() || r.gone) throw Error('REPORT_MISSING'); r.keep = true; await deps.db.put(r); emit(); return r; }); },
      save: save, sync: sync, enforce: enforce, zDysku: fromDrive, listaDysku: driveList,
      list: async function () { return (await mine()).sort(function (a, b) { return a.updated < b.updated ? 1 : -1; }); },
      get: async function (id) { var r = await deps.db.get(id); return r && r.owner === deps.owner() ? r : null; }, // tylko raporty zalogowanego konta (uwaga Codex #101)
      /* Odzyskane do edycji (etap 2c): klocek Raporty pokazuje je jak zwykłe inspekcje z pigułką „Odzyskana” – także te, których Word jest już tylko na Dysku. */
      recovered: async function () { return (await mine(true)).filter(function (r) { return r.rec && r.snap; }).sort(function (a, b) { return a.rec < b.rec ? 1 : -1; }); },
      setRec: function (id, on) {
        return serial(async function () {
          var r = await deps.db.get(id);
          if (!r || r.owner !== deps.owner()) throw Error('REPORT_MISSING');
          if (on && !r.snap) throw Error('REPORT_NO_DATA');
          r.rec = on ? r.rec || (deps.now ? deps.now() : Date.now()) : 0;
          await deps.db.put(r); emit(); return r;
        });
      },
      stats: async function () { return stats(await mine(), lim); },
      busy: function () { return !!syncing; },
      limits: function () { return Object.assign({}, lim); }
    };
  }

  /* Synchronizacja telefon ↔ tablet przez Dysk (Grzegorz 05/12/2026; logika: moduly/synchronizacja). Jedzie wpis raportu, który
     już był na Dysku (id plików Word/PDF/dane), bez samych plików: na drugim urządzeniu raport jest „na Dysku, nie w telefonie”
     (jak po zwolnieniu z limitu) i otwiera się z Dysku tą samą drogą co dziś. Raport z niewysłaną poprawką na tym urządzeniu
     nie jest zastępowany. Plik zostaje w telefonie, dopóki ma tu nowszą wersję. */
  function synchronizacja(db, who) {
    var S = globalThis.OESTSynchronizacja; if (!S) return;
    var LOKALNE = ['docx', 'pdf', 'bytes', 'gone', 'dirty', 'synced', 'keep', 'driveOnly'];
    function bez(r) { var o = Object.assign({}, r); LOKALNE.forEach(function (k) { delete o[k]; }); return o; }
    S.zarejestruj('raporty', {
      odczyt: async function () { var me = who(), out = {}; (await db.all()).forEach(function (r) { if (r.owner === me && r.driveSnapId) out[r.id] = bez(r); }); return out; },
      zapis: async function (zmiany) {
        var me = who(), ok = [], ks = Object.keys(zmiany);
        for (var i = 0; i < ks.length; i++) {
          var k = ks[i], v = zmiany[k], old = await db.get(k);
          if (old && old.owner !== me) continue;
          if (old && !old.gone && (old.dirty || v === null)) continue; // poprawka czeka na wysyłkę albo jedyna kopia plików w telefonie
          if (v === null) { if (old) await db.del(k); ok.push(k); continue; }
          if (v.owner !== me || !v.driveSnapId) continue;
          await db.put(Object.assign({}, v, { docx: null, pdf: null, bytes: 0, gone: true, dirty: false, keep: !!(old && old.keep), synced: old && old.synced || '' }));
          ok.push(k);
        }
        return ok;
      }
    });
  }
  function createBrowser(win) {
    function who() { return win.OESTKonto.email(); } // moduly/konto
    var open = N().baza(win.indexedDB, 'oest-raporty', function (d) { d.createObjectStore('raporty', { keyPath: 'id' }); }, 'STORAGE_READ'); // moduly/narzedzia
    function tx(mode, fn) {
      return open().then(function (db) {
        return new Promise(function (res, rej) {
          var t = db.transaction('raporty', mode), out = fn(t.objectStore('raporty'));
          t.oncomplete = function () { res(out && out.result !== undefined ? out.result : undefined); };
          t.onerror = t.onabort = function () { rej(t.error || Error('STORAGE_WRITE')); };
        });
      });
    }
    var listeners = [];
    function all() { return tx('readonly', function (s) { return s.getAll(); }).then(function (a) { return a || []; }); }
    // zapis zatwierdzony → synchronizacja telefon ↔ tablet (moduly/synchronizacja; bez modułu – nic)
    function zgloszenie() { var S = globalThis.OESTSynchronizacja; if (S) S.zmiana('raporty'); }
    var db = {
        get: function (id) { return tx('readonly', function (s) { return s.get(id); }); },
        put: function (r) { return tx('readwrite', function (s) { s.put(r); }).then(function (x) { zgloszenie(); return x; }); },
        del: function (id) { return tx('readwrite', function (s) { s.delete(id); }).then(function (x) { zgloszenie(); return x; }); },
        all: all
      };
    var store = createStore({
      db: db,
      owner: who,
      onChange: function () { listeners.forEach(function (f) { try { f(); } catch (e) {} }); try { win.dispatchEvent(new win.CustomEvent('oest:raporty')); } catch (e) {} } // blad-ok: best-effort notification, a failing listener or event must not stop the rest
    });
    store.onChange = function (f) { listeners.push(f); };
    var driveProvider = null;
    store.configure = function(o) { driveProvider = o.drive; };
    function drive() { if (!driveProvider) throw Error('REPORT_DRIVE'); return driveProvider(); }
    var download = store.zDysku, listDrive = store.listaDysku;
    store.zDysku = function (id) { return download(id, drive()); };
    store.listaDysku = function () { return listDrive(drive()); };
    store.find = find; store.day = day;
    synchronizacja(db, who);
    return store;
  }

  /* Przeglądarka raportów (etap 2b): szukanie po słowach w nazwie, kodzie, PPM, folderze (budynek / rodzaj) i dacie dd/mm/rrrr; filtr budynku. */
  function day(r) {
    var t = r.meta && r.meta.sentAt || Date.parse(r.updated) || 0, d = new Date(t);
    if (!t) return '';
    return N().data(d);
  }
  function find(recs, q, f) {
    f = f || {};
    var words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
    return recs.filter(function (r) {
      if (f.building && (r.folder || [])[0] !== f.building) return false;
      var m = r.meta || {}, hay = [r.name, (r.folder || []).join(' '), m.code, m.ppm, m.type, day(r), (r.file || '').replace(/(\d{2})(\d{2})(\d{4})(?!\d)/g, '$1/$2/$3')].join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
  }
  return { createStore: createStore, createBrowser: createBrowser, plan: plan, stats: stats, safe: safe, LIMITS: LIMITS, find: find, day: day };
});
