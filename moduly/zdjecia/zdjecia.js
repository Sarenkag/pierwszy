/* Moduł zdjęć (moduly/zdjecia) – wielokrotnego użytku, bez kodu inspekcji.
 *
 * JEDYNE miejsce zapisu zdjęć w apkach OEST (Grzegorz 04/11/2026: „wystarczy, że się raz zapisze, pozostałe moduły
 * korzystają z jednego miejsca”). Inspekcje, szkice i raporty trzymają tylko id zdjęcia, nie własne kopie.
 *
 * Apka woła:  OESTZdjecia.save(plik, { source, category, code, location, point, kind, hold, when })
 *               kind  = 'formularz' | 'ogolne' | 'punkt' | 'dowod' – rozmiar w Standardzie: 1600 / wybór Duże 2560, Średnie 1600, Małe 800 / 800 / 800 px → { id, blob, width, height, … }
 *               point = punkt / pytanie, przy którym zrobiono zdjęcie (np. nazwa kranu) – trafia do nazwy pliku i wyszukiwania
 *               hold  = kto trzyma zdjęcie (np. 'inspekcja'); trzymanego zdjęcia sprzątanie nigdy nie kasuje z telefonu
 *             OESTZdjecia.blob(id) → zdjęcie;  OESTZdjecia.release(hold, zostaw, minWiekMs) → zwalnia nieużywane
 * Moduł sam:  kompresuje (jakość z ustawień), zapisuje w osobnym magazynie na telefonie (IndexedDB „oest-zdjecia”),
 *             pilnuje limitu miejsca, nadaje nazwę i folder (dzień / kategoria), a przez sync() wysyła na dysk.
 * Dysk jest podawany z zewnątrz jako adapter { ensureFolder(name, parentId), upload(parentId, name, blob, props), remove(id),
 * find(parentId, name, props) }, więc ten sam moduł zadziała w innej apce z innym dyskiem. props = { oestPhoto: id zdjęcia }
 * – plik na dysku nosi id zdjęcia, więc po przerwanej wysyłce ponowna próba znajduje ten sam plik zamiast robić duplikat.
 *
 * Zasady bezpieczeństwa danych:
 *  - z telefonu znikają tylko zdjęcia, które są już na dysku (niewysłanych nie kasujemy nigdy),
 *  - zdjęcia trzymane przez inspekcję (hold) nie znikają z telefonu nawet po wysłaniu na dysk,
 *  - z dysku znikają najstarsze, gdy przekroczony jest limit dysku (wpis w apce zostaje oznaczony, że go tam już nie ma).
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OESTZdjecia = api.createBrowser(root);
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  var MB = 1024 * 1024, THUMB = 400; // miniatura: dłuższy bok w px
  var PRESETS = {
    standard: { max: 1920, q: 0.8, pl: 'Standard (formularz 1600 px, ogólne do wyboru 2560 / 1600 / 800 px, przy pytaniu 800 px)', en: 'Standard (form 1600 px, general 2560 / 1600 / 800 px to choose, at a question 800 px)' },
    wysoka: { max: 3000, q: 0.85, pl: 'Wysoka (do 3000 px, ok. 1,5 MB)', en: 'High (up to 3000 px, about 1.5 MB)' },
    oryginal: { max: 0, q: 0.92, pl: 'Oryginał (pełna rozdzielczość, ok. 3 MB)', en: 'Original (full resolution, about 3 MB)' }
  };
  var DEFAULTS = { preset: 'standard', phoneLimitMB: 200, warnMB: 100, driveLimitMB: 5120, wifiOnly: true, general: 'srednie' };

  function cleanSettings(s) {
    var out = Object.assign({}, DEFAULTS, s || {});
    if (!PRESETS[out.preset]) out.preset = DEFAULTS.preset;
    out.phoneLimitMB = clampInt(out.phoneLimitMB, 100, 100000, DEFAULTS.phoneLimitMB);
    out.warnMB = clampInt(out.warnMB, 10, 100000, DEFAULTS.warnMB); // ostrzeżenia licznika (osobno od limitu folderu)
    out.driveLimitMB = clampInt(out.driveLimitMB, 100, 1000000, DEFAULTS.driveLimitMB);
    out.wifiOnly = out.wifiOnly !== false;
    delete out.stamp; // bez daty na zdjęciu (Grzegorz 25.11.2026: „Daty ma nie być wcale”) – dawne ustawienie znika przy odczycie
    if (!GENERAL.some(function (g) { return g.v === out.general; })) out.general = DEFAULTS.general;
    delete out.rootName; // dawne ustawienie znika przy odczycie: nazwa folderu na Dysku pochodzi ze ścieżki OESTDysk
    var sciezka = DYSK.sciezka('zdjecia').join('/'); // zdjęcia pod „Smart Managed Solutions / OEST App / Zdjęcia" (moduly/dysk)
    if (out.rootPath !== sciezka) out.rootId = ''; // stare id folderu waży tylko przy tej samej ścieżce, dla której powstało
    out.rootPath = sciezka;
    return out;
  }
  function clampInt(v, min, max, def) { v = Math.round(Number(v)); return Number.isFinite(v) && v >= min && v <= max ? v : def; }
  var NZ = root.OESTNarzedzia || (typeof require === 'function' && require('../narzedzia/narzedzia.js')), pad = NZ.pad;
  var DYSK = root.OESTDysk || (typeof require === 'function' && require('../dysk/dysk.js')); // ścieżki folderów OEST na Dysku
  // nazwy plików bezpieczne dla Androida i Dysku: bez / \ : * ? " < > | i znaków sterujących
  function safe(s) { return NZ.nazwaPliku(s, 80); }

  /* Folder i nazwa z kontekstu: Smart Managed Solutions / OEST App / Zdjęcia / 2026-11 / 01 / Isolators / TB-L13 ISO-027 171405.jpg */
  function place(meta, when) {
    var d = when instanceof Date && !isNaN(when) ? when : new Date();
    var month = d.getFullYear() + '-' + pad(d.getMonth() + 1), day = pad(d.getDate());
    var category = safe(meta.category) || (meta.source === 'reactive' ? 'Reactive' : 'Inne'); // i18n-ok: nazwa folderu na Dysku
    var label = [safe(meta.location), safe(meta.code), safe(meta.point)].filter(Boolean).join(' ') || category;
    var time = pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
    return { folder: [month, day, category], name: label + ' ' + time + '.jpg', day: month + '-' + day };
  }

  /* Bez daty na zdjęciu (Grzegorz 25.11.2026: „Daty ma nie być wcale”, zmiana PROD-029): moduł niczego nie wpisuje w zdjęcie
     – ani przy zapisie, ani w raporcie. Datę zrobienia trzyma tylko wpis (created) i nazwa pliku. */

  /* Data zrobienia z EXIF (DateTimeOriginal, zapas DateTime) – jedno miejsce dla apek (przeniesione z inspekcji 09/11/2026).
     Zwraca Promise<Date|null> z dokładnością do minuty; brak EXIF / nie JPEG / błąd = null. */
  function exifDate(file) {
    if (!file || typeof file.slice !== 'function') return Promise.resolve(null);
    return file.slice(0, 262144).arrayBuffer().then(function (buf) {
      var v = new DataView(buf), n = v.byteLength;
      if (n < 4 || v.getUint16(0) !== 0xFFD8) return null;
      var o = 2;
      while (o + 4 <= n) {
        var mk = v.getUint16(o), len = v.getUint16(o + 2);
        if (mk === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) return tiff(o + 10);
        if ((mk & 0xFF00) !== 0xFF00 || mk === 0xFFDA) return null;
        o += 2 + len;
      }
      return null;
      function tiff(t) {
        var le = v.getUint16(t) === 0x4949;
        function u16(p) { return v.getUint16(p, le); }
        function u32(p) { return v.getUint32(p, le); }
        function tags(ifd) {
          var out = {}, c = u16(t + ifd);
          for (var i = 0; i < c; i++) { var e = t + ifd + 2 + i * 12; if (e + 12 > n) break; out[u16(e)] = e; }
          return out;
        }
        function str(e) {
          var cnt = u32(e + 4), p = cnt > 4 ? t + u32(e + 8) : e + 8, s = '';
          for (var i = 0; i < cnt - 1 && p + i < n; i++) s += String.fromCharCode(v.getUint8(p + i));
          return s;
        }
        var i0 = tags(u32(t + 4)), s = '';
        if (i0[0x8769]) { var ex = tags(u32(i0[0x8769] + 8)); if (ex[0x9003]) s = str(ex[0x9003]); }
        if (!s && i0[0x0132]) s = str(i0[0x0132]);
        var m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(s);
        if (!m || +m[1] < 2000) return null;
        return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
      }
    }).catch(function () { return null; }); // blad-ok: no EXIF; takenAt falls back to the file date
  }
  // kiedy zrobiono zdjęcie, gdy apka nie podała `when`: EXIF, potem data pliku (nie z przyszłości), na końcu „teraz”
  // (przegląd Codex PR #127: zdjęcie z galerii w Reactive dostawało datę dodania zamiast zrobienia)
  function takenAt(file, now) {
    return exifDate(file).then(function (ex) {
      if (ex) return ex;
      var lm = file && Number(file.lastModified);
      return lm > 0 && lm <= now + 60000 ? new Date(lm) : new Date(now);
    });
  }

  /* Wymiary po kompresji (bez powiększania). */
  // Rozmiar wg rodzaju zdjęcia w Standardzie (Grzegorz 05/11/2026): formularz na całą stronę A4 musi być czytelny,
  // ogólne trochę mniejsze, przy pytaniu / kranie najmniejsze (w raporcie są małe). Bez rodzaju = jak formularz.
  // dowod = zdjęcie tylko na dowód wykonania (krany Flushingu, izolatory – Grzegorz 05/11): rozmiar jak w raporcie, ok. 0,1 MB.
  // 05/11 07:38: przy pytaniach / kranach / izolatorach zawsze Małe 800 px; ogólne – wybór Duże 2560 / Średnie 1600 / Małe 800
  // (przełącznik przy przycisku zdjęć, pamiętany w ustawieniach, domyślnie Średnie). Formularz 1600 (08:24).
  var KINDS = { formularz: { max: 1600, q: 0.8 }, ogolne: { max: 1600, q: 0.78 }, duze: { max: 2560, q: 0.8 }, male: { max: 800, q: 0.75 },
    punkt: { max: 800, q: 0.75 }, dowod: { max: 800, q: 0.75 } };
  // rozmiar zdjęć ogólnych: wartość ustawienia → rodzaj w KINDS (jedno miejsce dla inspekcji i Reactive)
  var GENERAL = [{ v: 'duze', kind: 'duze', pl: 'Duże', en: 'Large' }, { v: 'srednie', kind: 'ogolne', pl: 'Średnie', en: 'Medium' }, { v: 'male', kind: 'male', pl: 'Małe', en: 'Small' }];
  function generalKind(v) { for (var i = 0; i < GENERAL.length; i++) if (GENERAL[i].v === v) return GENERAL[i].kind; return 'ogolne'; }
  function limits(preset, kind) {
    var p = PRESETS[preset] || PRESETS.standard;
    if (p === PRESETS.standard && KINDS[kind]) p = KINDS[kind];
    return { max: p.max, q: p.q };
  }
  // największy dłuższy bok, jaki moduł zapisze (0 = bez limitu). Z rodzajem ('formularz' | 'ogolne' | 'punkt' | 'dowod'): dla tego rodzaju,
  // ogólne wg przełącznika Duże/Średnie/Małe; bez rodzaju: największy ze wszystkich (np. edytor bez kontekstu).
  function maxFor(preset, general, kind) {
    var p = PRESETS[preset] || PRESETS.standard; if (p !== PRESETS.standard) return p.max || 0;
    if (kind) return limits(preset, kind === 'ogolne' ? generalKind(general) : KINDS[kind] ? kind : '').max || 0;
    return Object.keys(KINDS).reduce(function (m, k) { return Math.max(m, KINDS[k].max); }, 0);
  }
  // te same obliczenia w głównym wątku i w Workerze (kod funkcji trafia do Workera tekstem – jedno źródło)
  function fitTo(w, h, p) {
    var s = p.max ? Math.min(1, p.max / Math.max(w, h)) : 1;
    return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)), quality: p.q };
  }
  function fit(w, h, preset, kind) { return fitTo(w, h, limits(preset, kind)); }

  /* Co skasować, żeby zmieścić się w limitach. Rekordy: {id, created, size, blob?, driveId?, driveDeleted?} */
  function plan(records, settings) {
    var s = cleanSettings(settings);
    // od najstarszych, aż zmieści się w limicie: moduly/narzedzia (ponadLimit – to samo dla raportów)
    var size = function (r) { return r.size; };
    var drive = NZ.ponadLimit(records.filter(function (r) { return r.driveId && !r.driveDeleted; }), { wg: 'created', limit: s.driveLimitMB * MB, rozmiar: size });
    var phone = NZ.ponadLimit(records.filter(function (r) { return r.hasBlob; }), { wg: 'created', limit: s.phoneLimitMB * MB, rozmiar: size, zostaw: function (r) {
      // niewysłane zostają na telefonie; zdjęcie skasowane już z Dysku (limit Dysku) to jedyna kopia (przegląd ChatGPT 09/11/2026, pkt 1);
      // zdjęcie w inspekcji (hold) zostaje na telefonie
      return !r.driveId || r.driveDeleted || r.hold;
    } });
    return { driveRemove: drive.usun, phoneRemove: phone.usun, phoneOver: phone.suma > s.phoneLimitMB * MB };
  }

  function stats(records) {
    var out = { count: records.length, phoneBytes: 0, phoneCount: 0, driveBytes: 0, driveCount: 0, pending: 0, pendingBytes: 0 };
    records.forEach(function (r) {
      if (r.hasBlob) { out.phoneBytes += r.size || 0; out.phoneCount++; }
      if (r.driveId && !r.driveDeleted) { out.driveBytes += r.size || 0; out.driveCount++; }
      if (r.hasBlob && !r.driveId) { out.pending++; out.pendingBytes += r.size || 0; }
    });
    return out;
  }

  /* Wyszukiwanie: po dniu (2026-11-01), kodzie, miejscu, kategorii. Wszystkie słowa muszą pasować. */
  function search(records, query) {
    var words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
    return records.filter(function (r) {
      var hay = [r.day, r.code, r.location, r.point, r.kind, r.category, r.name, r.source].join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    }).sort(function (a, b) { return a.created < b.created ? 1 : -1; });
  }

  /* Magazyn + synchronizacja. deps: { db: {all, get, put, del}, settings: {load, save}, compress(file, preset, kind), wifi(), now() } */
  var ENFORCE_MS = 1500, UPLOAD_AT_ONCE = 2;
  function createStore(deps) {
    var syncing = null, enforcing = Promise.resolve(), listeners = [], savedListeners = [], timer = null;
    var orphanRetry = []; // osierocone pliki, których kasowania nie dokończono (błąd Dysku): następna synchronizacja kasuje je ponownie
    var later = deps.later || function (fn, ms) { var t = setTimeout(fn, ms); if (t && t.unref) t.unref(); return function () { clearTimeout(t); }; };
    function laterEnforce() {
      if (timer) timer(); // kolejne zdjęcie w serii przesuwa przegląd
      timer = later(function () { timer = null; enforcing = enforcing.then(function () { return enforce(null); }).catch(function () {}).then(function () { emit(); }); }, ENFORCE_MS); // blad-ok: background cleanup pass, the next save or sync retries it
    }
    function emit(list) { (list || listeners).forEach(function (f) { try { f(); } catch (_) {} }); } // blad-ok: one failing listener must not stop the others
    // każde konto ma osobne zdjęcia i osobny stan Dysku (inne konto na tym samym telefonie ich nie widzi)
    function owner() { return String((deps.owner && deps.owner()) || ''); }
    async function mine() { var o = owner(); return (await deps.db.all()).filter(function (r) { return (r.owner || '') === o; }); }
    function settings() { return cleanSettings(deps.settings.load()); }
    function setSettings(next) { var s = cleanSettings(Object.assign({}, deps.settings.load(), next)); deps.settings.save(s); emit(); return s; }
    async function list() { return (await mine()).map(meta); }
    function meta(r) { var m = Object.assign({}, r); delete m.blob; m.hasBlob = !!r.blob; return m; }

    async function save(file, info) {
      info = info || {};
      var when = info.when instanceof Date && !isNaN(info.when) ? info.when : await takenAt(file, deps.now());
      var s = settings(), kind = info.kind === 'ogolne' ? generalKind(s.general) : KINDS[info.kind] ? info.kind : '';
      var out = await deps.compress(file, s.preset, kind);
      var p = place(info, when);
      var rec = { id: deps.id(), owner: owner(), created: when.toISOString(), saved: new Date(deps.now()).toISOString(), day: p.day, folder: p.folder, name: p.name,
        source: safe(info.source) || 'inne', category: safe(info.category), code: safe(info.code), location: safe(info.location),
        point: safe(info.point), kind: kind, hold: safe(info.hold),
        width: out.width, height: out.height, size: out.blob.size, preset: s.preset, blob: out.blob, driveId: '', driveDeleted: false };
      await deps.db.put(rec);
      // sprzątanie po limicie w tle: zapis zdjęcia nie czeka na przegląd całego folderu (prędkość zapisu, Grzegorz 04/11).
      // Audyt zdjęć, punkt 7 (zgoda 09/11/2026): przegląd folderu RAZ po serii zdjęć (ENFORCE_MS ciszy), nie po każdym zdjęciu.
      emit(); laterEnforce();
      emit(savedListeners);
      var m = meta(rec); m.blob = out.blob; m.thumb = out.thumb || null; // ten sam plik (i miniatura) dla wołającego: bez drugiej kopii
      return m;
    }

    /* Oznacza istniejące zdjęcia jako trzymane przez `holder` (np. kopie wracające do przywróconej inspekcji). */
    async function keep(ids, holder) {
      holder = safe(holder); if (!holder) return 0;
      var n = 0;
      for (var i = 0; i < (ids || []).length; i++) { var r = await deps.db.get(ids[i]); if (r && (r.hold !== holder || r.unused)) { r.hold = holder; delete r.unused; await deps.db.put(r); n++; } }
      if (n) emit();
      return n;
    }

    /* Zwalnia zdjęcia trzymane przez `holder`, których id nie ma w `keep` (lista id albo Set) od co najmniej minAgeMs.
       Czas liczy się od chwili, gdy zdjęcie przestało być w inspekcji (pierwsze wywołanie, które go nie ma w `keep`,
       zapisuje `unused`), a nie od zrobienia zdjęcia: zdjęcie sprzed 3 tygodni z wyczyszczonej dziś inspekcji jest
       trzymane jeszcze pełne minAgeMs (Grzegorz 08/11/2026: po wyczyszczeniu „niech trzyma przez miesiąc”).
       Zdjęcie, które wróciło do `keep`, traci `unused`. Zwolnione zostaje w folderze OEST – tylko podlega limitowi. */
    async function release(holder, keep, minAgeMs) {
      holder = safe(holder); if (!holder) return 0;
      var ks = keep instanceof Set ? keep : new Set(keep || []), now = deps.now(), edge = now - (minAgeMs || 0), n = 0, all = await mine();
      for (var i = 0; i < all.length; i++) {
        var r = all[i];
        if (r.hold !== holder) continue;
        if (ks.has(r.id)) { if (r.unused) { delete r.unused; await deps.db.put(r); } continue; } // znów w inspekcji: licznik od nowa
        if (!r.unused) { r.unused = new Date(now).toISOString(); await deps.db.put(r); }
        if (Date.parse(r.unused) > edge) continue; // świeże też czeka: znacznik powstaje najwcześniej przy zapisie zdjęcia
        r.hold = ''; delete r.unused; await deps.db.put(r); n++;
      }
      if (n) { await enforce(null); emit(); }
      return n;
    }

    async function enforce(drive) {
      var all = await mine(), p = plan(all.map(meta), settings());
      if (drive) for (var i = 0; i < p.driveRemove.length; i++) {
        var r = await deps.db.get(p.driveRemove[i]);
        try { await drive.remove(r.driveId); } catch (e) { if (!/404/.test(String(e && e.message))) throw e; }
        r.driveDeleted = true;
        if (!r.blob) await deps.db.del(r.id); else await deps.db.put(r);
      }
      for (var j = 0; j < p.phoneRemove.length; j++) {
        var x = await deps.db.get(p.phoneRemove[j]);
        if (!x || !x.driveId || x.driveDeleted) continue; // bez kopii na Dysku nigdy nie kasujemy z telefonu (jedyna kopia)
        x.blob = null; await deps.db.put(x);
      }
      return p;
    }

    /* Wysyła niewysłane (od najstarszych), potem pilnuje limitów. force=true pomija warunek Wi-Fi (ręczne „wyślij teraz”). */
    function sync(drive, force) {
      if (syncing) return syncing;
      syncing = (async function () {
        var s = settings(), who = owner();
        function allowed() { return !(s.wifiOnly && !force && deps.wifi() !== true); }
        if (!allowed()) return { skipped: 'wifi', sent: 0 };
        var sent = 0, orphanError = null;
        // osierocone pliki z poprzedniej synchronizacji (kasowanie nie dotarło na Dysk): ponowne kasowanie przed wysyłkami
        for (var o = 0; o < orphanRetry.length; o++) {
          try { await drive.remove(orphanRetry[o]); orphanRetry.splice(o--, 1); }
          catch (e) { if (/404/.test(String(e && e.message))) orphanRetry.splice(o--, 1); else orphanError = orphanError || e; }
        }
        await enforce(drive); // najpierw zaległe sprzątanie Dysku, żeby pełny Dysk nie blokował wysyłki
        // foldery na Dysku: ścieżka z moduly/dysk (OESTDysk.folder), folderyDysku z moduly/narzedzia (to samo dla raportów); id zapamiętane w ustawieniach
        var folderId = NZ.folderyDysku(drive, {
          id: async function () { if (!s.rootId) { var id = await DYSK.folder(drive, 'zdjecia'); s = setSettings({ rootId: id, rootPath: s.rootPath }); } return s.rootId; },
          zapomnij: function () { s = setSettings({ rootId: '' }); }
        });
        var all = (await mine()).filter(function (r) { return r.blob && !r.driveId; })
          .sort(function (a, b) { return a.created < b.created ? -1 : 1; });
        function parentOf(r) { return folderId(r.folder); }
        // Przerwana wysyłka (audyt 06/11/2026): plik mógł już trafić na dysk, zanim apka zapisała driveId (zamknięcie apki,
        // utrata sieci po wysłaniu). Przed wysyłką znacznik upTry; przy ponownej próbie najpierw szukamy pliku z id tego
        // zdjęcia – znaleziony = ten sam plik, bez duplikatu. Bez znacznika (zwykły przypadek) nie ma dodatkowego zapytania.
        var orphans = [];
        async function one(r, parent, up) {
          var props = { oestPhoto: r.id };
          if (!up) {
            if (!r.upTry) { var mark = await deps.db.get(r.id); if (!mark) return; mark.upTry = true; await deps.db.put(mark); }
            up = await drive.upload(parent, r.name, r.blob, props);
          }
          var fresh = await deps.db.get(r.id);
          if (!fresh) { orphans.push(up.id); return; } // zdjęcie usunięte w trakcie: plik zdejmowany z Dysku po parze (bez osieroconego pliku)
          fresh.driveId = up.id; fresh.upTry = false; fresh.synced = new Date(deps.now()).toISOString();
          await deps.db.put(fresh); sent++; emit();
        }
        // Audyt zdjęć, punkt 8 (zgoda 09/11/2026): po UPLOAD_AT_ONCE pliki naraz, od najstarszych. Foldery ustalane po kolei
        // (bez podwójnych folderów), potem pliki pary równolegle. Błąd jednego: drugi kończy się i zapisuje driveId, potem błąd idzie dalej.
        // Sprzątanie Dysku po każdej parze (pełny Dysk nie blokuje następnej próby) – nie po każdym pliku (punkt 7).
        for (var i = 0; i < all.length; i += UPLOAD_AT_ONCE) {
          if (owner() !== who) return { skipped: 'account', sent: sent }; // zmiana konta w trakcie: reszta czeka
          if (!allowed()) return { skipped: 'wifi', sent: sent }; // utrata Wi-Fi w trakcie: reszta czeka
          // foldery i szukanie po przerwanej wysyłce (upTry) po kolei – adapter Google puszcza naraz tylko same wysyłki plików
          var batch = all.slice(i, i + UPLOAD_AT_ONCE), parents = [], found = [];
          for (var j = 0; j < batch.length; j++) {
            parents.push(await parentOf(batch[j]));
            found.push(batch[j].upTry && drive.find ? await drive.find(parents[j], '', { oestPhoto: batch[j].id }) : null); // tylko po id zdjęcia (nazwa nie musi być unikalna i bywa długa)
          }
          orphans = []; var res = await Promise.allSettled(batch.map(function (r, k) { return one(r, parents[k], found[k]); }));
          for (var o = 0; o < orphans.length; o++) {
            try { await drive.remove(orphans[o]); }
            catch (e) { if (!/404/.test(String(e && e.message))) { orphanRetry.push(orphans[o]); orphanError = orphanError || e; } } // nie 404: ponowne kasowanie w następnej synchronizacji, błąd widoczny po parze
          }
          await enforce(drive);
          for (var e = 0; e < res.length; e++) if (res[e].status === 'rejected') throw res[e].reason;
        }
        if (orphanError) throw orphanError; // kasowanie osieroconego pliku nieudane: błąd widoczny po wysyłkach, plik czeka na ponowną próbę
        setSettings({ lastSync: new Date(deps.now()).toISOString() });
        return { sent: sent };
      })().finally(function () { syncing = null; emit(); });
      return syncing;
    }

    async function blob(id) { var r = await deps.db.get(id); return r && r.blob; }
    async function remove(id) { await deps.db.del(id); emit(); }
    function onChange(f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; }
    function onSaved(f) { savedListeners.push(f); }
    return { save: save, keep: keep, release: release, list: list, blob: blob, remove: remove, sync: sync, settings: settings, setSettings: setSettings,
      onChange: onChange, onSaved: onSaved, busy: function () { return !!syncing; } };
  }

  /* ---- przeglądarka / Android WebView ---- */
  // zapis zatwierdzony → synchronizacja telefon ↔ tablet (moduly/synchronizacja; bez modułu – nic)
  function zgloszenie(n) { var S = globalThis.OESTSynchronizacja; if (S) S.zmiana(n); }
  function idb(win) {
    var open = NZ.baza(win.indexedDB, 'oest-zdjecia', function (d) { d.createObjectStore('photos', { keyPath: 'id' }); }); // moduly/narzedzia
    function tx(mode, fn) {
      return open().then(function (db) {
        return new Promise(function (res, rej) {
          var t = db.transaction('photos', mode), st = t.objectStore('photos'), out;
          var req = fn(st); if (req) req.onsuccess = function () { out = req.result; };
          t.oncomplete = function () { res(out); }; t.onerror = t.onabort = function () { rej(t.error); };
        });
      });
    }
    return {
      all: function () { return tx('readonly', function (s) { return s.getAll(); }).then(function (x) { return x || []; }); },
      get: function (id) { return tx('readonly', function (s) { return s.get(id); }); },
      put: function (r) { return tx('readwrite', function (s) { s.put(r); }).then(function (x) { zgloszenie('zdjecia'); return x; }); },
      del: function (id) { return tx('readwrite', function (s) { s.delete(id); }).then(function (x) { zgloszenie('zdjecia'); return x; }); }
    };
  }
  /* Kompresja (07/11/2026, audyt wydajności): dekodowanie, zmniejszanie i JPEG idą w Web Workerze (OffscreenCanvas),
     więc ekran nie zacina się przy zapisie (pomiar: blokada ok. 61 ms → 0 ms na zdjęcie przy zwolnionym procesorze).
     Ten sam algorytm co w głównym wątku: te same wymiary (fitTo), białe tło, miniatura z tego samego płótna, ta sama jakość.
     Gdy Worker nie działa (stary WebView, błąd), zdjęcie robi się jak dawniej w głównym wątku – zapis nigdy nie przepada. */
  function workerSource() {
    return 'var THUMB=' + THUMB + ';var fitTo=' + fitTo.toString() + ';\n' +
      'onmessage=async function(e){var d=e.data,img;try{' +
      'try{img=await createImageBitmap(d.file,{imageOrientation:"from-image"});}catch(_){img=await createImageBitmap(d.file);}' +
      'var f=fitTo(img.width,img.height,d.lim),c=new OffscreenCanvas(f.width,f.height),g=c.getContext("2d");' +
      'g.fillStyle="#fff";g.fillRect(0,0,f.width,f.height);g.drawImage(img,0,0,f.width,f.height);if(img.close)img.close();' +
      'var k=Math.min(1,THUMB/Math.max(f.width,f.height)),t=new OffscreenCanvas(Math.max(1,Math.round(f.width*k)),Math.max(1,Math.round(f.height*k)));' +
      't.getContext("2d").drawImage(c,0,0,t.width,t.height);' +
      'var both=await Promise.all([c.convertToBlob({type:"image/jpeg",quality:f.quality}),t.convertToBlob({type:"image/jpeg",quality:0.8})]);' +
      'postMessage({id:d.id,blob:both[0],thumb:both[1],width:f.width,height:f.height});' +
      '}catch(err){postMessage({id:d.id,error:String(err&&err.message||err)});}};';
  }
  function compressWorker(win) {
    var w = null, broken = false, seq = 0, wait = {};
    function fail(why) { broken = true; var x = wait; wait = {}; Object.keys(x).forEach(function (k) { x[k].no(new Error(why)); }); try { if (w) w.terminate(); } catch (_) {} w = null; } // blad-ok: the broken worker is dropped either way
    function start() {
      if (w || broken) return w;
      try {
        if (typeof win.Worker !== 'function' || typeof win.OffscreenCanvas !== 'function' || !win.Blob || !win.URL || !win.URL.createObjectURL) { broken = true; return null; }
        var url = win.URL.createObjectURL(new win.Blob([workerSource()], { type: 'text/javascript' }));
        w = new win.Worker(url);
        w.onmessage = function (e) { var d = e.data || {}, j = wait[d.id]; if (!j) return; delete wait[d.id]; if (d.error || !d.blob) j.no(new Error(d.error || 'IMAGE_COMPRESSION')); else j.ok(d); };
        w.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); fail('WORKER'); };
        w.onmessageerror = function () { fail('WORKER'); };
      } catch (_) { broken = true; w = null; }
      return w;
    }
    return function (file, lim) {
      var wk = start(); if (!wk) return Promise.reject(new Error('NO_WORKER'));
      var id = ++seq;
      return new Promise(function (ok, no) { wait[id] = { ok: ok, no: no }; wk.postMessage({ id: id, file: file, lim: lim }); });
    };
  }
  /* Wczytanie i zmniejszenie zdjęcia – JEDNO miejsce dla całej apki (Grzegorz 24/11/2026: „zmiana w jednym miejscu działa
     wszędzie”; wcześniej po swojemu robiły to inspekcje, Reactive, Mój profil, aparat i odczyt). Apka woła:
       OESTZdjecia.wczytaj(blob)              → Promise<obraz> (obrót z EXIF; zapas bez obrotu; ostatni zapas przez <img>)
       OESTZdjecia.plotno(obraz, px, { tlo }) → płótno: dłuższy bok najwyżej px (0 = bez zmniejszania), tlo = kolor pod spodem;
                                                obraz po narysowaniu jest zamykany (pamięć), chyba że { zamknij: false }
       OESTZdjecia.zmniejsz(blob, { px, jakosc, typ, tlo }) → Promise<{ blob, width, height }> (domyślnie JPEG 0.9) */
  function wczytajIn(win) {
    return function (blob) {
      function viaImg() { return new Promise(function (res, rej) { var i = new win.Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = win.URL.createObjectURL(blob); }); }
      if (win.createImageBitmap) return win.createImageBitmap(blob, { imageOrientation: 'from-image' }).catch(function () { return win.createImageBitmap(blob); }).catch(viaImg);
      return viaImg();
    };
  }
  function plotnoIn(win) {
    return function (src, px, o) {
      o = o || {};
      var f = fitTo(src.width, src.height, { max: px || 0 }), c = win.document.createElement('canvas');
      c.width = f.width; c.height = f.height;
      var g = c.getContext('2d');
      if (o.tlo) { g.fillStyle = o.tlo; g.fillRect(0, 0, f.width, f.height); }
      g.drawImage(src, 0, 0, f.width, f.height);
      if (o.zamknij !== false && src.close) src.close();
      return c;
    };
  }
  function zmniejszIn(win) {
    var wczytaj = wczytajIn(win), plotno = plotnoIn(win);
    return function (blob, o) {
      o = o || {};
      return wczytaj(blob).then(function (img) {
        var c = plotno(img, o.px, o);
        return new Promise(function (res) { c.toBlob(res, o.typ || 'image/jpeg', o.jakosc == null ? 0.9 : o.jakosc); }).then(function (b) {
          if (!b) throw Error('IMAGE_COMPRESSION');
          return { blob: b, width: c.width, height: c.height };
        });
      });
    };
  }
  function compressMain(win) {
    var wczytaj = wczytajIn(win), plotno = plotnoIn(win);
    return async function (file, lim) {
      var img = await wczytaj(file), f = fitTo(img.width, img.height, lim), c = plotno(img, lim.max, { tlo: '#fff' });
      // miniatura z tego samego płótna (bez drugiego dekodowania), dla ekranów z podglądem
      var t = plotno(c, THUMB, { zamknij: false });
      var both = await Promise.all([new Promise(function (res) { c.toBlob(res, 'image/jpeg', f.quality); }), new Promise(function (res) { t.toBlob(res, 'image/jpeg', 0.8); })]);
      if (!both[0]) throw Error('IMAGE_COMPRESSION');
      return { blob: both[0], thumb: both[1], width: f.width, height: f.height };
    };
  }
  function compressIn(win) {
    var inWorker = compressWorker(win), onMain = compressMain(win);
    var api = function (file, preset, kind) {
      var lim = limits(preset, kind);
      return inWorker(file, lim).then(function (r) { api.last = 'worker'; return r; }, function () { api.last = 'main'; return onMain(file, lim); });
    };
    api.last = '';
    return api;
  }
  /* Synchronizacja telefon ↔ tablet przez Dysk (Grzegorz 05/12/2026; logika: moduly/synchronizacja). Rekord zdjęcia jedzie bez
     pliku; plik zdjęcia z innego urządzenia pobierany jest raz z jego kopii w folderze OEST na Dysku (driveId). Usunięcie z innego
     urządzenia nie kasuje zdjęcia, którego plik jest w tym telefonie (jedyna kopia). Ustawienia zdjęć bez folderu i czasu wysyłki. */
  function synchronizacja(store, baza, who, KEY) {
    var S = globalThis.OESTSynchronizacja; if (!S) return;
    function bez(r) { var o = Object.assign({}, r); delete o.blob; delete o.upTry; delete o.zInnego; return o; }
    async function moje() { var o = who(); return (await baza.all()).filter(function (r) { return (r.owner || '') === o; }); }
    S.zarejestruj('zdjecia', {
      odczyt: async function () { var out = {}; (await moje()).forEach(function (r) { out[r.id] = bez(r); }); return out; },
      zapis: async function (zmiany) {
        var ok = [], ks = Object.keys(zmiany);
        for (var i = 0; i < ks.length; i++) {
          var k = ks[i], v = zmiany[k], old = await baza.get(k);
          if (v === null) { if (old && old.blob) continue; if (old) await baza.del(k); ok.push(k); continue; }
          var rec = Object.assign({}, v, { owner: who() });
          if (old && old.blob) rec.blob = old.blob; else if (!old || old.zInnego) { rec.blob = null; rec.zInnego = 1; } else rec.blob = null;
          await baza.put(rec); ok.push(k);
        }
        return ok;
      },
      // tylko zdjęcia z innego urządzenia, których pliku tu jeszcze nie było (zdjęcie usunięte z telefonu przez limit nie wraca); bez driveId plik szukamy po oestPhoto
      uzupelnij: async function (pobierz, szukaj) {
        var all = (await moje()).filter(function (r) { return r.zInnego && !r.blob && !r.driveDeleted; });
        for (var i = 0; i < all.length; i++) {
          var r = all[i], fileId = r.driveId;
          if (!fileId) {
            if (!szukaj) continue;
            var zn; try { zn = await szukaj({ oestPhoto: r.id }); } catch (e) { continue; } // blad-ok: the photo has not arrived on Drive, the next sync tries again
            if (!zn || !zn.id) continue; // blad-ok: no file with this id on Drive yet, the next sync tries again
            fileId = zn.id;
          }
          var b; try { b = await pobierz(fileId); } catch (e) { continue; } // blad-ok: that photo stays on the other device, the next sync retries it
          var x = await baza.get(r.id); if (!x || x.blob) continue;
          if (!r.driveId) x.driveId = fileId; // to plik tego samego rekordu: bez zapisanego id to urządzenie wysłałoby zdjęcie drugi raz
          x.blob = new Blob([b], { type: 'image/jpeg' }); delete x.zInnego; await baza.put(x);
        }
      }
    });
    S.dokument('zdjecia-ustawienia', {
      czytaj: function () { try { return JSON.parse(globalThis.localStorage.getItem(KEY()) || '{}'); } catch (_) { return {}; } }, // blad-ok: unreadable settings fall back to the defaults
      zmien: function (fn) { var o; try { o = JSON.parse(globalThis.localStorage.getItem(KEY()) || '{}'); } catch (_) { o = {}; } store.setSettings(fn(o)); }, // blad-ok: unreadable settings fall back to the defaults
      pomin: ['rootId', 'rootPath', 'lastSync']
    });
  }
  function createBrowser(win) {
    function who() { return win.OESTKonto.email(); } // moduly/konto
    function KEY() { return 'oest.zdjecia.v1.' + who(); }
    var compress = compressIn(win);
    // Zmniejszanie w tle podczas podglądu (audyt wydajności zdjęć, punkt 1; zgoda Grzegorza 08/11/2026): aparat woła prepare(blob, kind),
    // gdy pokazuje podgląd, a save() bierze gotowy wynik, jeśli to ten sam plik i te same ustawienia rozmiaru. Inaczej zmniejsza jak dawniej.
    var prepped = [], hits = 0;
    function prepKey(preset, kind) { return JSON.stringify(limits(preset, kind)); }
    async function sameBytes(a, b) {
      if (a === b) return true;
      if (!a || !b || !a.slice || !b.slice || a.size !== b.size) return false;
      // cały plik, po 1 MB (inne zdjęcie tej samej wielkości nie może dostać cudzego wyniku – uwaga z przeglądu PR #95)
      for (var at = 0, CH = 1 << 20; at < a.size; at += CH) {
        var x = new Uint8Array(await a.slice(at, at + CH).arrayBuffer()), y = new Uint8Array(await b.slice(at, at + CH).arrayBuffer()), q = x.length >> 2, j = 0;
        if (x.byteOffset % 4 === 0 && y.byteOffset % 4 === 0) { var x4 = new Uint32Array(x.buffer, x.byteOffset, q), y4 = new Uint32Array(y.buffer, y.byteOffset, q); for (; j < q; j++) if (x4[j] !== y4[j]) return false; j = q << 2; }
        for (; j < x.length; j++) if (x[j] !== y[j]) return false;
      }
      return true;
    }
    // gotowy wynik z podglądu pasuje tylko z tą samą datą na zdjęciu (inna minuta / data z EXIF = zmniejszenie od nowa)
    async function compressPrepared(file, preset, kind) {
      var key = prepKey(preset, kind);
      for (var i = 0; i < prepped.length; i++) {
        var e = prepped[i];
        if (e.key === key && await sameBytes(e.blob, file)) { prepped.splice(i, 1); hits++; return e.p.catch(function () { return compress(file, preset, kind); }); } // blad-ok: a failed preview result is compressed again
      }
      return compress(file, preset, kind);
    }
    var baza = idb(win);
    var store = createStore({
      owner: who,
      db: baza,
      settings: {
        // folder telefonu 200 MB, ostrzeżenia od 100 MB (Grzegorz 05/11/2026): stary domyślny 1024 MB zamieniamy raz na 200 MB
        load: function () { var o; try { o = JSON.parse(win.localStorage.getItem(KEY()) || '{}'); } catch (_) { o = {}; } if (!o.limitV2) { if (o.phoneLimitMB === 1024) o.phoneLimitMB = 200; o.limitV2 = 1; try { win.localStorage.setItem(KEY(), JSON.stringify(o)); } catch (_) {} } return o; }, // blad-ok: unreadable settings fall back to the defaults; the migration write retries on the next load
        save: function (s) { try { win.localStorage.setItem(KEY(), JSON.stringify(s)); } catch (_) {} zgloszenie('zdjecia-ustawienia'); } // blad-ok: the settings stay in memory when the cache write fails
      },
      compress: compressPrepared,
      wifi: NZ.wifi, // moduly/narzedzia (jedno miejsce)
      now: function () { return Date.now(); },
      id: function () { return win.crypto.randomUUID(); }
    });
    // Stan i akcje przełącznika; widok w szkielet/src/czesci/RozmiarZdjec.vue.
    store.rozmiar = function () {
      function dane() {
        var value = store.settings().general;
        return { value: value, options: GENERAL, index: GENERAL.map(function (g) { return g.v; }).indexOf(value) };
      }
      return {
        dane: dane,
        na: function (f) { return store.onChange(function () { f(dane()); }); },
        akcja: function (v) {
          var opts = GENERAL.map(function (g) { return g.v; });
          if (v == null) v = opts[(opts.indexOf(store.settings().general) + 1) % opts.length];
          if (opts.indexOf(v) >= 0) store.setSettings({ general: v });
        }
      };
    };
    // największy dłuższy bok, jaki moduł zapisze przy obecnych ustawieniach (0 = bez limitu); dla aparatu/edytora: po co liczyć więcej
    // maxPx(kind): dla danego rodzaju (jak w save()) – aparat zmniejsza zdjęcie w Javie najwyżej do tego rozmiaru (audyt zdjęć, punkt 2)
    store.maxPx = function (kind) { var st = store.settings(); return maxFor(st.preset, st.general, kind); };
    // kind jak w save(): 'formularz' | 'ogolne' | 'punkt' | 'dowod'; trzymamy najwyżej 3 przygotowane zdjęcia (Powtórz zostawia stare)
    store.prepare = function (blob, kind) {
      if (!blob) return;
      var st = store.settings(), k = kind === 'ogolne' ? generalKind(st.general) : KINDS[kind] ? kind : '', key = prepKey(st.preset, k);
      for (var i = 0; i < prepped.length; i++) if (prepped[i].blob === blob && prepped[i].key === key) return;
      var p = compress(blob, st.preset, k); p.catch(function () {}); // blad-ok: preview warm-up; save compresses again when it fails
      prepped.push({ blob: blob, key: key, p: p }); while (prepped.length > 3) prepped.shift();
    };
    store.preparedHits = function () { return hits; }; // ile zapisów wzięło gotowy wynik z podglądu – do testów
    store.compressedIn = function () { return compress.last; }; // 'worker' | 'main' – do testów i pomiarów
    store.wczytaj = wczytajIn(win); store.plotno = plotnoIn(win); store.zmniejsz = zmniejszIn(win); // jedno wczytanie i zmniejszanie zdjęć w apce
    synchronizacja(store, baza, who, KEY);
    store.PRESETS = PRESETS; store.GENERAL = GENERAL; store.place = place; store.exifDate = exifDate; store.stats = stats; store.search = search;
    return store;
  }

  return { PRESETS: PRESETS, DEFAULTS: DEFAULTS, GENERAL: GENERAL, generalKind: generalKind, maxFor: maxFor, cleanSettings: cleanSettings, place: place, exifDate: exifDate, takenAt: takenAt, fit: fit, limits: limits, fitTo: fitTo, plan: plan, stats: stats,
    search: search, createStore: createStore, createBrowser: createBrowser };
});
