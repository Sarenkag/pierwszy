/* Moduł synchronizacji (moduly/synchronizacja) – JEDYNE miejsce, które przenosi dane apki między urządzeniami jednego konta Google
 * przez Dysk Google tego konta (Grzegorz 05/12/2026: „telefon i tablet na tym samym koncie Google → te same dane”, żadnej innej chmury).
 *
 * Każdy magazyn danych zostaje u swojego właściciela (ZASADY R8/R9: jeden plik otwiera bazę / czyta klucz). Właściciel tylko
 * zgłasza się tutaj i mówi, co ma, a ten moduł liczy zmiany, scala i rozmawia z Dyskiem:
 *
 *   OESTSynchronizacja.configure({ google: function () { return OESTGoogle; } })   – Dysk wstrzykuje apka (module-adapters.js)
 *   OESTSynchronizacja.zarejestruj(nazwa, {
 *       odczyt: () => Promise<{ klucz: wartość }>,      // rekordy tego urządzenia (bieżące konto); bez danych właściwych tylko urządzeniu
 *       zapis: (zmiany) => Promise<[klucz]|undefined>,   // zmiany z innego urządzenia: { klucz: wartość | null (= usunięty) };
 *                                                       //   zwraca klucze, które przyjął (undefined = wszystkie); nieprzyjęte czekają
 *       pliki: { lista(), potrzebne(), czytaj(id), zapisz(id, blob) },  // opcjonalnie: nagrania i inne pliki jako osobne pliki na Dysku
 *       uzupelnij: (pobierz, szukaj) => Promise         // opcjonalnie: brakujące pliki, które już są na Dysku (zdjęcia, raporty);
 *                                                       //   szukaj(props) → plik na Dysku po appProperties, gdy rekord nie ma jeszcze id pliku
 *     })
 *   OESTSynchronizacja.dokument(nazwa, { czytaj, zmien, tablice, mapy, pomin, pominPola, plikiOsobno })  – to samo dla magazynu
 *       „jeden dokument na konto” (Reactive, Klucze, Power trace, Pytania, Ustawienia): rekord = element tablicy z id, wpis mapy
 *       albo pole dokumentu; plikiOsobno: zdjęcia (Blob) nie w JSON, tylko jako osobne pliki (wysłane raz, pobrane raz)
 *   OESTSynchronizacja.zmiana(nazwa)  – właściciel zapisał coś u siebie (po zatwierdzeniu zapisu)
 *   OESTSynchronizacja.teraz()        – synchronizacja wszystkich magazynów (start apki, powrót do apki, powrót sieci robi moduł sam)
 *   OESTSynchronizacja.ostatnia()     – czas ostatniej udanej synchronizacji (ISO) albo ''
 *   OESTSynchronizacja.lampka()       – 'ok' (wszystko na Dysku) | 'czeka' (zmiany niewysłane) | 'limit' (dzienny limit
 *                                       przekroczony, tylko na sieci taryfowej) | 'miejsce' (pauza: mało wolnego miejsca)
 *   OESTSynchronizacja.szacunek()     – { pobrac, wyslac }: bajty do pobrania i wysłania w następnej synchronizacji
 *   OESTSynchronizacja.wypchnij()     – zgłoszone zmiany od razu (wyjście z apki robi moduł sam)
 *   zdarzenie „oest:synchronizacja” { ostatnia, lampka, szacunek, dane: [magazyny zmienione z innego urządzenia] } – Konto, lampka, ekrany
 *
 * Zasady (Grzegorz 05/12/2026):
 *  - każdy rekord ma czas ostatniej zmiany (liczony tutaj przy każdym zapisie właściciela, trzymany w bazie „oest-synchronizacja”);
 *    wygrywa nowsza zmiana; usunięcie idzie jako znacznik usunięcia i nie kasuje cudzej nowszej zmiany;
 *    rekordy sprzed pierwszej synchronizacji (bez czasu): przy różnych wersjach wygrywa pełniejsza (dłuższa) – dane z telefonu
 *    nie przegrywają z pustymi ustawieniami świeżo zainstalowanej apki,
 *  - dane z różnych urządzeń się sumują: nowe rekordy z obu zostają,
 *  - pliki (nagrania) wysyłane raz, pobierane, gdy ich brak; z Dysku nic nie znika,
 *  - cicho w tle: tylko cichy token (OESTGoogle.ready / background) – bez okna logowania; bez sieci nic nie wychodzi, zmiany czekają,
 *  - na Dysku folder „OEST App/Backup” (ścieżkę i foldery daje moduly/dysk/dysk.js), w nim magazyn w 16 plikach JSON „nazwa.NN.json” i podfolder „pliki”;
 *    wysyłana i pobierana tylko część, która się zmieniła (czas zmiany i suma z listy folderu, przegląd 07/12/2026, pkt 1),
 *  - bezpieczniki: plik leci raz (najpierw szukamy go na Dysku), najmniej 30 s między synchronizacjami, dzienny limit
 *    200 MB ruchu tylko na sieci taryfowej – dane komórkowe i Wi-Fi oznaczone przez Androida jako taryfowa, na zwykłym
 *    Wi-Fi bez limitu (Grzegorz 18/12/2026: „Chcę je zwiększyć do 200"); bajty danych liczą się na każdej sieci:
 *    wysłane i pobrane z Dysku, także zdjęcia pobierane przez tablet dla siebie (Grzegorz 17/12/2026: tablet na Wi-Fi
 *    z limitem danych), licznik od zera o północy czasu telefonu, po przekroczeniu stop do jutra i czerwona lampka;
 *    pauza, gdy wolne miejsce na urządzeniu spada do 5% (lampka 'miejsce', wznowienie samo, gdy miejsca wróci);
 *    przed synchronizacją szacunek MB do pobrania i wysłania (szacunek, Grzegorz 18/12/2026).
 * Nie przenosi: konta i tokenów Google, haseł, modeli AI, kolejki raportów do wysłania (raport wysyła urządzenie, które go zleciło)
 * – tego właściciele w ogóle tu nie zgłaszają.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OESTSynchronizacja = api.createBrowser(root);
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  var N = function () { return root.OESTNarzedzia || require('../narzedzia/narzedzia.js'); }; // baza, base64, skrót, sieć: moduly/narzedzia
  var D = function () { return root.OESTDysk || require('../dysk/dysk.js'); }; // ścieżki folderów na Dysku: moduly/dysk
  var PLIKI = 'pliki', TYP = 'application/vnd.google-apps.folder'; // i18n-ok: nazwy folderów na Dysku (stałe, nie tekst ekranu)
  var CISZA = 2000; // ms po ostatnim zapisie, zanim zmiany pójdą na Dysk (seria zapisów = jedna synchronizacja)
  var ODSTEP = 30000; // ms: najmniejszy odstęp między synchronizacjami (bezpiecznik, Grzegorz 05/12/2026)
  var LIMIT = 200 * 1024 * 1024; // bajtów danych na dzień (Grzegorz 18/12/2026: „Chcę je zwiększyć do 200"): wysłane i pobrane z Dysku na każdej sieci; stop tylko na sieci taryfowej (dane komórkowe, Wi-Fi oznaczone taryfowa), na zwykłym Wi-Fi bez limitu
  var CZESCI = 16; // magazyn na Dysku w tylu plikach (przegląd 07/12/2026, pkt 1); rekord zawsze w tej samej części na każdym urządzeniu

  // ---------- wartości: JSON z plikami w środku (Blob, bajty, daty) – takie same na każdym urządzeniu ----------
  function stabilny(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
    if (Array.isArray(v)) return '[' + v.map(stabilny).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ':' + stabilny(v[k]); }).join(',') + '}';
  }
  function odcisk(tekst) { return N().skrot(tekst) + '.' + tekst.length; }
  function czesc(k) { var n = parseInt(N().skrot(String(k)), 36) % CZESCI; return (n < 10 ? '0' : '') + n; }
  function bajty(v) { return v instanceof Uint8Array ? v : ArrayBuffer.isView(v) ? new Uint8Array(v.buffer, v.byteOffset, v.byteLength) : new Uint8Array(v); }
  // pliki: gdy podany (magazyn z plikiOsobno: Klucze, Power trace), Blob nie idzie w JSON, tylko jako odnośnik { $oestPlik: id } –
  // plik leci osobno (raz) do folderu „pliki”; id = sha256 treści, więc ten sam plik ma to samo id na każdym urządzeniu
  async function koduj(v, pliki) {
    if (v === null || typeof v !== 'object') return v;
    if (typeof Blob !== 'undefined' && v instanceof Blob) {
      if (!pliki) return { $oestBlob: N().bytesToB64(new Uint8Array(await v.arrayBuffer())), typ: v.type || '' };
      var id = 'f' + await N().sha256(v); pliki[id] = v; return { $oestPlik: id, typ: v.type || '' };
    }
    if (v instanceof ArrayBuffer || ArrayBuffer.isView(v)) return { $oestBajty: N().bytesToB64(bajty(v)) };
    if (v instanceof Date) return { $oestData: isNaN(v) ? '' : v.toISOString() };
    if (Array.isArray(v)) { var a = []; for (var i = 0; i < v.length; i++) a.push(await koduj(v[i], pliki)); return a; }
    var o = {}, k = Object.keys(v);
    for (var j = 0; j < k.length; j++) if (v[k[j]] !== undefined && typeof v[k[j]] !== 'function') o[k[j]] = await koduj(v[k[j]], pliki);
    return o;
  }
  // pliki: { id: Blob } dla odnośników $oestPlik (pobrane wcześniej); brak pliku = błąd SYNC_FILE (rekord poczeka)
  function dekoduj(v, pliki) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(function (x) { return dekoduj(x, pliki); });
    if (typeof v.$oestPlik === 'string') { if (!pliki || !pliki[v.$oestPlik]) throw Error('SYNC_FILE'); return pliki[v.$oestPlik]; }
    if (typeof v.$oestBlob === 'string') return new Blob([N().b64ToBytes(v.$oestBlob)], { type: v.typ || '' });
    if (typeof v.$oestBajty === 'string') return N().b64ToBytes(v.$oestBajty);
    if (typeof v.$oestData === 'string') return new Date(v.$oestData);
    var o = {}; Object.keys(v).forEach(function (k) { o[k] = dekoduj(v[k], pliki); });
    return o;
  }

  // ---------- magazyn „jeden dokument na konto”: rekord = element tablicy (po id), wpis mapy albo całe pole ----------
  function idEl(el) { return el && (typeof el.id === 'string' || typeof el.id === 'number') ? String(el.id) : '~' + odcisk(stabilny(el)); }
  function bezPol(v, pola) { if (!pola || !v || typeof v !== 'object' || Array.isArray(v)) return v; var o = Object.assign({}, v); pola.forEach(function (p) { delete o[p]; }); return o; }
  function rozloz(doc, cfg) {
    var out = {};
    if (!doc || typeof doc !== 'object') return out;
    Object.keys(doc).forEach(function (f) {
      if ((cfg.pomin || []).indexOf(f) >= 0 || doc[f] === undefined) return;
      var v = doc[f];
      if ((cfg.tablice || []).indexOf(f) >= 0 && Array.isArray(v)) v.forEach(function (el) { out['t|' + f + '|' + idEl(el)] = el; });
      else if ((cfg.mapy || []).indexOf(f) >= 0 && v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).forEach(function (k) { out['m|' + f + '|' + k] = v[k]; });
      else out['p|' + f] = bezPol(v, (cfg.pominPola || {})[f]);
    });
    return out;
  }
  function zloz(doc, zmiany, cfg) {
    Object.keys(zmiany).forEach(function (k) {
      var typ = k.slice(0, 1), reszta = k.slice(2), i = reszta.indexOf('|'), f = typ === 'p' ? reszta : reszta.slice(0, i), id = reszta.slice(i + 1), v = zmiany[k];
      if (typ === 't') {
        var a = Array.isArray(doc[f]) ? doc[f] : (doc[f] = []), at = a.findIndex(function (el) { return idEl(el) === id; });
        if (v === null) { if (at >= 0) a.splice(at, 1); } else if (at >= 0) a[at] = v; else a.push(v);
      } else if (typ === 'm') {
        var o = doc[f] && typeof doc[f] === 'object' && !Array.isArray(doc[f]) ? doc[f] : (doc[f] = {});
        if (v === null) delete o[id]; else o[id] = v;
      } else if (v === null) delete doc[f];
      else {
        var pola = (cfg.pominPola || {})[f], stare = doc[f];
        doc[f] = pola && v && typeof v === 'object' && stare && typeof stare === 'object' ? Object.assign({}, v, pola.reduce(function (z, p) { if (p in stare) z[p] = stare[p]; return z; }, {})) : v;
      }
    });
    return doc;
  }

  // ---------- konflikty: nowsza zmiana wygrywa ----------
  // wpis = { h: odcisk, t: czas zmiany (ms; 1 = sprzed pierwszej synchronizacji), n: długość, u: 1 = usunięty }
  function rowne(a, b) { return a.h === b.h && !a.u === !b.u; }
  function wygrywa(a, b) {
    if (!b) return true; if (!a) return false;
    if (a.t !== b.t) return a.t > b.t;
    var la = a.u ? -1 : a.n || 0, lb = b.u ? -1 : b.n || 0;
    if (la !== lb) return la > lb; // ten sam czas (dane sprzed synchronizacji): pełniejsza wersja
    return String(a.h) > String(b.h);
  }
  function wpis(e) { var o = { h: e.h, t: e.t, n: e.n || 0 }; if (e.u) o.u = 1; return o; }
  // dwa dokumenty z Dysku (np. dwa pliki o tej samej nazwie po równoczesnym utworzeniu) → jeden
  function scalZdalne(a, b) {
    var out = { v: 1, r: Object.assign({}, a.r), p: Object.assign({}, b.p, a.p) };
    Object.keys(b.r || {}).forEach(function (k) { var x = out.r[k], y = b.r[k]; if (!x || (!rowne(y, x) && wygrywa(y, x))) out.r[k] = y; });
    return out;
  }
  // ---------- scalanie po polach (przegląd 07/12/2026, pkt 7): ten sam rekord zmieniony na dwóch urządzeniach ----------
  // b = wersja, którą oba urządzenia ostatnio miały wspólnie (ostatni znany stan Dysku), l = tutaj, r = z innego urządzenia.
  // Pole zmienione tylko po jednej stronie bierze tę zmianę; to samo pole zmienione po obu stronach – nowsza zmiana (lWygrywa).
  // Obiekty – po kluczach; tablice elementów z niepowtarzalną tożsamością (id, zid – zdjęcia, questionId – pytania) – po niej (kolejność też względem bazy); tablice bez tożsamości (odpowiedzi
  // na pytania: pozycja = pytanie) tej samej długości – po pozycji; tablice z tożsamością tylko u części elementów i pliki ($oest…) – w całości.
  function zwykly(v) { return !!v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).some(function (k) { return k.charAt(0) === '$'; }); }
  function tozsamosc(x) {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
    var k = ['id', 'zid', 'questionId'].filter(function (y) { return typeof x[y] === 'string' || typeof x[y] === 'number'; })[0];
    return k ? k + ':' + x[k] : null;
  }
  // po tożsamości tylko, gdy każdy element ją ma i żadna się nie powtarza (wspólne pole relacji, np. shiftId, nie jest tożsamością)
  function zIdami(a) { if (!Array.isArray(a)) return false; var byl = {}; return a.every(function (x) { var t = tozsamosc(x); if (t === null || byl[t]) return false; byl[t] = 1; return true; }); }
  function bezIdow(a) { return Array.isArray(a) && a.every(function (x) { return tozsamosc(x) === null; }); }
  function scalPola(b, l, r, lWygrywa) {
    var sl = stabilny(l), sr = stabilny(r), sb = stabilny(b);
    if (sl === sr || sr === sb) return l;
    if (sl === sb) return r;
    if (zwykly(b) && zwykly(l) && zwykly(r)) {
      var o = {}, k = {};
      [b, l, r].forEach(function (x) { Object.keys(x).forEach(function (y) { k[y] = 1; }); });
      Object.keys(k).forEach(function (y) { var v = scalPola(b[y], l[y], r[y], lWygrywa); if (v !== undefined) o[y] = v; });
      return o;
    }
    if (zIdami(b) && zIdami(l) && zIdami(r)) {
      var mapa = function (a) { var m = {}; a.forEach(function (x) { m[tozsamosc(x)] = x; }); return m; };
      var mb = mapa(b), ml = mapa(l), mr = mapa(r), out = [], byl = {};
      // kolejność też po bazie: przestawiona tylko po jednej stronie – bierze tę stronę; po obu – nowsza zmiana
      var przestawiona = function (a, ma) { return a.map(tozsamosc).filter(function (t) { return t in mb; }).join('\n') !== b.map(tozsamosc).filter(function (t) { return t in ma; }).join('\n'); };
      var pl = przestawiona(l, ml), pr = przestawiona(r, mr), lPierwsza = pl && !pr ? true : pr && !pl ? false : lWygrywa;
      (lPierwsza ? l.concat(r) : r.concat(l)).forEach(function (x) {
        var id = tozsamosc(x); if (byl[id]) return; byl[id] = 1;
        var v = scalPola(mb[id], ml[id], mr[id], lWygrywa); if (v !== undefined && v !== null) out.push(v);
      });
      return out;
    }
    if (bezIdow(b) && bezIdow(l) && bezIdow(r) && l.length === b.length && r.length === b.length) return l.map(function (x, i) { return scalPola(b[i], x, r[i], lWygrywa); });
    return lWygrywa ? l : r;
  }
  function wpisZ(v, t) { var s = stabilny(v); return { h: odcisk(s), t: t, n: s.length, w: v }; }
  /* Serce synchronizacji (bez sieci, do testów): meta = wpisy tego urządzenia, lok = zakodowane wartości, zd = dokument z Dysku,
     baza = rekordy dokumentu z Dysku z poprzedniej synchronizacji tego urządzenia (wspólna wersja do scalania po polach), teraz = ms.
     Zwraca: doLokalnie { klucz: wartość|null }, przyjmij { klucz: wpis } (meta po zapisie lokalnym), zdalny (nowy dokument), zmienZdalny. */
  function scal(meta, lok, zd, baza, teraz) {
    var klucze = {}, doLokalnie = {}, przyjmij = {}, nowe = {}, zmien = false;
    baza = baza || {};
    Object.keys(meta).forEach(function (k) { klucze[k] = 1; }); Object.keys(zd.r || {}).forEach(function (k) { klucze[k] = 1; });
    Object.keys(klucze).forEach(function (k) {
      var L = meta[k], R = (zd.r || {})[k], B = baza[k];
      // zmiana po obu stronach od wspólnej wersji: scalenie po polach, wynik nowszy od obu
      if (L && R && !L.u && !R.u && !rowne(R, L) && B && !B.u && B.w !== undefined && R.w !== undefined && lok[k] !== undefined && L.h !== B.h && R.h !== B.h) {
        var m = scalPola(B.w, lok[k], R.w, !wygrywa(R, L)), e = wpisZ(m, Math.max(teraz || 0, L.t + 1, R.t + 1));
        nowe[k] = e; zmien = true;
        if (e.h !== L.h) doLokalnie[k] = m; else przyjmij[k] = wpis(e);
        return;
      }
      if (R && (!L || (!rowne(R, L) && wygrywa(R, L)))) { // nowsza zmiana z innego urządzenia
        nowe[k] = R;
        if (R.u) { if (L && !L.u) doLokalnie[k] = null; else przyjmij[k] = wpis(R); }
        else if (R.w !== undefined) doLokalnie[k] = R.w;
      } else if (L && (!R || !rowne(R, L))) { // nowsza zmiana tutaj (albo Dysk jeszcze jej nie ma)
        var e2 = wpis(L); if (!L.u) e2.w = lok[k];
        nowe[k] = e2; zmien = true;
      } else if (L && R) { // ta sama treść: wspólny, późniejszy czas
        var t = Math.max(L.t, R.t);
        nowe[k] = R.t === t ? R : Object.assign({}, R, { t: t });
        if (R.t !== t) zmien = true;
        if (L.t !== t) przyjmij[k] = Object.assign(wpis(L), { t: t });
      }
    });
    return { doLokalnie: doLokalnie, przyjmij: przyjmij, zdalny: { v: 1, r: nowe, p: Object.assign({}, zd.p) }, zmienZdalny: zmien };
  }
  /* Zmiany na tym urządzeniu od ostatniego razu: nowy lub inny rekord = czas teraz, zniknięty = znacznik usunięcia. */
  function roznice(meta, lok, teraz, pierwszy) {
    var zmiana = false;
    Object.keys(lok).forEach(function (k) {
      var s = stabilny(lok[k]), h = odcisk(s), e = meta[k];
      if (!e || e.u || e.h !== h) { meta[k] = { h: h, t: !e && pierwszy ? 1 : teraz, n: s.length }; zmiana = true; }
    });
    Object.keys(meta).forEach(function (k) { if (!meta[k].u && !Object.prototype.hasOwnProperty.call(lok, k)) { meta[k] = { h: '', t: teraz, n: 0, u: 1 }; zmiana = true; } });
    return zmiana;
  }

  // ---------- bezpieczniki (Grzegorz 05/12/2026): odstęp między synchronizacjami i dzienny limit ruchu ----------
  // ile ms jeszcze czekać na następną synchronizację (0 = można teraz); ostatni = czas startu poprzedniej (ms)
  function zaIle(ostatni, teraz) { return ostatni ? Math.max(0, ostatni + ODSTEP - teraz) : 0; }
  // licznik bajtów tego dnia: wysłane i pobrane, także zdjęcia pobierane przez tablet (uzupelnij; Grzegorz 17/12/2026: tablet na Wi-Fi z limitem danych); nowy dzień (północ czasu telefonu) = od zera
  function dolicz(r, dzien, n) { return { d: dzien, b: (r && r.d === dzien ? r.b || 0 : 0) + Math.max(0, n || 0) }; }
  function ponadLimit(r, dzien) { return !!(r && r.d === dzien && r.b >= LIMIT); }
  // znak plików magazynu na Dysku (id, czas zmiany, suma kontrolna): ten sam znak = plik się nie zmienił, nie trzeba go pobierać
  function znakPlikow(pliki) {
    var z = (pliki || []).map(function (f) { return f && f.id && (f.modifiedTime || f.md5Checksum) ? [f.id, f.modifiedTime || '', f.md5Checksum || '', f.size || ''].join(':') : ''; });
    return z.indexOf('') >= 0 ? '' : z.sort().join('|');
  }
  // id plików ($oestPlik), do których odnosi się wartość
  function odnosniki(v, out) {
    out = out || [];
    if (v && typeof v === 'object') {
      if (typeof v.$oestPlik === 'string') { if (out.indexOf(v.$oestPlik) < 0) out.push(v.$oestPlik); }
      else Object.keys(v).forEach(function (k) { odnosniki(v[k], out); });
    }
    return out;
  }

  // ---------- przebieg z Dyskiem ----------
  function create(deps) {
    var adaptery = {}, kolej = N().poKolei(), czekaj = {}, foldery = { konto: '' }, ostatniaCzas = '', blad = '';
    var ostatniStart = 0, odlozone = null, niewyslane = {}, ruch = null, ogloszone = '';
    var urz = { wolne: null, calkowite: null, taryfowa: true }, pobraneTeraz = 0, wstrzymane = '', szacunek = { pobrac: 0, wyslac: 0 };
    function google() { return deps.google ? deps.google() : null; }
    function konto() { return deps.konto(); }
    function dzis() { return N().dzienIso(new Date(deps.teraz())); }
    // stan urządzenia (wolne miejsce, sieć taryfowa): plugin OESTUrzadzenie (syn01); gdy go brak albo się wykruszy: limit działa, bez kontroli miejsca
    async function stanUrzadzenia() {
      try { return (await deps.urzadzenie()) || { wolne: null, calkowite: null, taryfowa: true }; }
      catch (e) { return { wolne: null, calkowite: null, taryfowa: true }; }
    }
    function baza(mode, fn) {
      return deps.baza().then(function (db) {
        return new Promise(function (res, rej) {
          var t = db.transaction('stan', mode), s = t.objectStore('stan'), r = fn(s);
          t.oncomplete = function () { res(r && 'result' in r ? r.result : undefined); };
          t.onerror = t.onabort = function () { rej(t.error || Error('SYNC_STORAGE')); };
        });
      });
    }
    function czytajStan(k) { return baza('readonly', function (s) { return s.get(k); }); }
    function zapiszStan(k, v) { return baza('readwrite', function (s) { s.put(v, k); }); }

    // lampka „Dysk”: miejsce = pauza (5% wolnego miejsca); limit = dzienny limit przekroczony (tylko sieć taryfowa); czeka = są zmiany niewysłane na Dysk (też bez sieci); ok = wszystko na Dysku
    function lampka() { return wstrzymane === 'miejsce' ? 'miejsce' : limitDzis() ? 'limit' : Object.keys(niewyslane).length || Object.keys(czekaj).length || (odlozone && odlozone.zmiana) ? 'czeka' : 'ok'; }
    function oglos(dane) {
      var l = lampka(), znak = l + '|' + ostatniaCzas + '|' + szacunek.pobrac + '|' + szacunek.wyslac; // szacunek w kluczu: zmiana szacunku też jest ogłaszana
      if (!dane && znak === ogloszone) return;
      ogloszone = znak;
      deps.zmienione({ ostatnia: ostatniaCzas, lampka: l, szacunek: szacunek, dane: dane || [] });
    }
    // ruch: do limitu liczą się bajty danych – wysłane i pobrane z Dysku, także zdjęcia pobierane przez tablet dla siebie
    // (uzupelnij; Grzegorz 17/12/2026: tablet na Wi-Fi z limitem danych); po przekroczeniu reszta czeka do jutra
    async function wczytajRuch() { if (!ruch) ruch = (await czytajStan('ruch').catch(function () { return null; })) || null; return ruch; } // blad-ok: no stored counter means the day starts fresh
    async function policz(n) { ruch = dolicz(await wczytajRuch(), dzis(), n); await zapiszStan('ruch', ruch).catch(function () {}); } // blad-ok: best-effort counter write, the in-memory count still works
    // dzienny limit zatrzymuje tylko na sieci taryfowej (dane komórkowe, Wi-Fi oznaczone taryfowa); bajty liczą się na każdej sieci (Grzegorz 18/12/2026)
    function limitDzis() { return urz.taryfowa && ponadLimit(ruch, dzis()); }
    function pilnuj() { if (limitDzis()) throw Error('SYNC_LIMIT'); }
    // pauza, gdy wolne miejsce spada do 5% całości: liczy się to, co już pobrane w tym przebiegu i (opcjonalnie) szacunek do pobrania
    function maloMiejsca(dodatkowe) { return urz.wolne != null && urz.calkowite > 0 && (urz.wolne - pobraneTeraz - (dodatkowe || 0)) < 0.05 * urz.calkowite; }
    function rozmiar(b) { return b ? b.byteLength != null ? b.byteLength : b.size != null ? b.size : b.length || 0 : 0; }

    async function folderDanych(G) {
      var kto = konto();
      if (foldery.konto !== kto) foldery = { konto: kto };
      if (!foldery.dane) foldery.dane = await D().folder(G, 'backup'); // ścieżkę „OEST App/Backup” i foldery daje moduly/dysk/dysk.js
      return foldery.dane;
    }
    async function folderPlikow(G) { if (!foldery.pliki) foldery.pliki = (await G.ensureFolder(PLIKI, await folderDanych(G))).id; return foldery.pliki; }
    // lista folderu to metadane (nazwy i id), nie ruch: licznik dziennego limitu bierze bajty danych, nie listę
    async function listaFolderu(G) { return G.listFiles(await folderDanych(G)); }
    // szacunek ruchu przed synchronizacją w bajtach (Grzegorz 18/12/2026: „policz, ile jest MB do pobrania i wysłania"):
    // pobrac = pliki magazynów na Dysku zmienione od ostatniego razu (znak różny od zapisanego),
    // wyslac = ostatni wysłany dokument magazynów ze zmianą niewysłaną (długość JSON-a)
    async function szacuj(lista) {
      var kto = konto(), pobrac = 0, wyslac = 0, nazwy = Object.keys(adaptery);
      for (var i = 0; i < nazwy.length; i++) {
        var st = (await czytajStan('meta|' + kto + '|' + nazwy[i])) || {}, nazwaPliku = nazwy[i] + '.json';
        var zn = st.zn || {}; for (var j = 0; j < lista.length; j++) { var f = lista[j], m = /^([\w-]+)\.(\d{2})\.json$/.exec(f.name || ''); if (f.name === nazwaPliku || (m && m[1] === nazwy[i] && znakPlikow([f]) !== zn[m[2]])) pobrac += Number(f.size) || 0; }
        if (niewyslane[nazwy[i]]) wyslac += JSON.stringify(st.zc || {}).length;
      }
      return { pobrac: pobrac, wyslac: wyslac };
    }
    // pobiera plik (także na żądanie właściciela, uzupelnij): każdy pobrany bajt liczy się do dziennego limitu
    // (Grzegorz 17/12/2026: tablet na Wi-Fi z limitem danych); liczone tutaj, więc jeden raz; przed pobraniem kontrola
    // 5% wolnego miejsca (SYNC_MIEJSCE), pobrane w przebiegu dorastają do pobraneTeraz
    async function pobierz(G, id) { if (maloMiejsca(0)) throw Error('SYNC_MIEJSCE'); var b = await G.downloadFile(id); pobraneTeraz += rozmiar(b); await policz(rozmiar(b)); return b; }
    function tekst(b) { return typeof b === 'string' ? b : new TextDecoder().decode(bajty(b)); }
    // null = pliku nie ma (404) albo jest uszkodzony (przegląd 07/12/2026, pkt 8): uszkodzonego nie nadpisujemy – zostaje na Dysku pod nazwą „….uszkodzony-rrrr-mm-dd.json”, magazyn idzie dalej z pozostałymi plikami
    async function pobierzDokument(G, f) {
      var b, d; try { b = await pobierz(G, f.id); } catch (e) { if (/404/.test(String(e && e.message))) return null; throw e; } try { d = JSON.parse(tekst(b)); } catch (e) { if (!(e instanceof SyntaxError)) throw e; pilnuj(); var t = new Blob([b], { type: 'application/json' }); await G.updateFile(f.id, t, String(f.name || 'dane').replace(/\.json$/, '') + '.uszkodzony-' + dzis() + '.json'); await policz(t.size); return null; } return d && d.v === 1 && d.r && typeof d.r === 'object' ? { v: 1, r: d.r, p: d.p || {} } : { v: 1, r: {}, p: {} };
    }
    // jeden plik do folderu „pliki” – raz: najpierw szukamy pliku z tym znacznikiem na Dysku, potem wysyłamy; id zapisane w indeksie p
    async function wyslijPlik(G, p, id, blob) {
      if (p[id]) return false;
      var folder = await folderPlikow(G), znak = /^[\w-]{1,100}$/.test(id) ? id : 'h' + N().skrot(id);
      var up = await G.findFile(folder, '', { oestPlik: znak });
      if (!up) { pilnuj(); up = await G.uploadFile(folder, N().nazwaPliku(id, 120), blob, { oestPlik: znak }); await policz(rozmiar(blob)); }
      if (!up || !up.id) return false;
      p[id] = { d: up.id, t: blob.type || '' }; return true;
    }
    async function pobierzPlik(G, p, id) { var b = await pobierz(G, p[id].d); return new Blob([b], { type: p[id].t || '' }); }

    async function jeden(nazwa, powod, lista) {
      var a = adaptery[nazwa], kto = konto();
      if (!a || !kto) return 'brak';
      var klucz = 'meta|' + kto + '|' + nazwa, st = (await czytajStan(klucz)) || { r: {} };
      var moje = a.plikiOsobno ? {} : null, lok = await koduj((await a.odczyt()) || {}, moje);
      if (konto() !== kto) return 'konto';
      if (roznice(st.r, lok, deps.teraz(), !st.byl)) st.wyslij = 1;
      st.byl = 1;
      await zapiszStan(klucz, st);
      if (st.wyslij) niewyslane[nazwa] = 1; else delete niewyslane[nazwa];
      if (powod === 'zmiana' && !st.wyslij) return 'bez-zmian'; // zapis z innego urządzenia wrócił do właściciela – nic nowego do wysłania
      await wczytajRuch();
      if (limitDzis()) return 'limit';
      var G = google();
      if (!G || !N().online() || !(await G.ready('drive'))) return 'czeka'; // bez sieci albo bez pozwolenia: zmiany czekają, bez okna
      return G.background(async function () {
        // magazyn na Dysku w CZESCI plikach „nazwa.NN.json” (przegląd 07/12/2026, pkt 1): zmiana wysyła tylko część, w której jest
        // zmieniony rekord, nie cały magazyn; pobierana też tylko część, która zmieniła się od ostatniego razu.
        // Dawny jeden plik „nazwa.json” (PR 286) jest wczytywany, rozkładany na części i usuwany, gdy części są już na Dysku.
        var folder = await folderDanych(G), czesci = {}, dawne = [];
        (lista || await listaFolderu(G)).forEach(function (f) {
          if (!f || f.mimeType === TYP) return;
          if (f.name === nazwa + '.json') { dawne.push(f); return; }
          var m = /^([\w-]+)\.(\d{2})\.json$/.exec(f.name || '');
          if (m && m[1] === nazwa) (czesci[m[2]] = czesci[m[2]] || []).push(f);
        });
        var zn = st.zn || {}, zc = st.zc || {}, zd = { v: 1, r: {}, p: {} }, glowne = {}, zbedne = [], znaki = {}, znane = {}, usun = [];
        var baza = st.b || {}; // pkt 7: wspólna wersja – tylko to, co to urządzenie faktycznie ma u siebie (przyjęte albo wysłane stąd)
        for (var c in czesci) {
          var lst = czesci[c].sort(function (x, y) { return x.id < y.id ? -1 : 1; }), znak = znakPlikow(lst), d = null;
          if (znak && znak === zn[c] && zc[c] && lst.length === 1) { d = zc[c]; glowne[c] = lst[0].id; } // część bez zmian: bez pobierania
          else for (var i = 0; i < lst.length; i++) {
            var x = await pobierzDokument(G, lst[i]);
            if (!x) continue;
            if (!glowne[c]) { glowne[c] = lst[i].id; d = x; } else { d = scalZdalne(d, x); zbedne.push(lst[i].id); }
          }
          if (!d) continue;
          znane[c] = d; znaki[c] = znak; zd = scalZdalne(zd, d);
        }
        for (var q = 0; q < dawne.length; q++) { var dd = await pobierzDokument(G, dawne[q]); if (dd) { zd = scalZdalne(zd, dd); usun.push(dawne[q].id); } }
        if (konto() !== kto) return 'konto';
        var w = scal(st.r, lok, zd, baza, deps.teraz()), doLok = {}, zmienione = [], mapa = {};
        async function naLokalne(k, v) {
          var ref = odnosniki(v);
          for (var j = 0; j < ref.length; j++) if (!mapa[ref[j]]) mapa[ref[j]] = moje && moje[ref[j]] || (w.zdalny.p[ref[j]] ? await pobierzPlik(G, w.zdalny.p, ref[j]) : null);
          try { doLok[k] = dekoduj(v, mapa); } catch (e) { if (!/SYNC_FILE/.test(String(e && e.message))) throw e; delete doLok[k]; } // plik jeszcze nie dotarł na Dysk: rekord poczeka
        }
        for (var k in w.doLokalnie) { if (w.doLokalnie[k] === null) doLok[k] = null; else await naLokalne(k, w.doLokalnie[k]); }
        if (Object.keys(doLok).length) {
          // pkt 7: rekord zmieniony tutaj w trakcie tej synchronizacji nie jest nadpisywany – zmiana z innego urządzenia scalana z nim po polach
          var moje2 = a.plikiOsobno ? {} : null, teraz = await koduj((await a.odczyt()) || {}, moje2);
          // pliki dodane tutaj w trakcie synchronizacji idą na Dysk razem z resztą (scalony rekord może się do nich odnosić)
          if (moje2) Object.keys(moje2).forEach(function (id) { if (!mapa[id]) mapa[id] = moje2[id]; if (moje && !moje[id]) moje[id] = moje2[id]; });
          for (var k2 in doLok) {
            if (stabilny(teraz[k2]) === stabilny(lok[k2])) continue;
            if (teraz[k2] === undefined || doLok[k2] === null || lok[k2] === undefined) { delete doLok[k2]; continue; } // następna synchronizacja wyśle nowszą zmianę stąd
            var m2 = scalPola(lok[k2], teraz[k2], w.doLokalnie[k2], true), e2 = wpisZ(m2, Math.max(deps.teraz(), (w.zdalny.r[k2] || {}).t + 1 || 0));
            w.zdalny.r[k2] = e2;
            w.zmienZdalny = true;
            await naLokalne(k2, m2);
          }
        }
        if (Object.keys(doLok).length) {
          var przyjete = await a.zapis(doLok);
          zmienione = przyjete || Object.keys(doLok);
          zmienione.forEach(function (k) { if (w.zdalny.r[k]) w.przyjmij[k] = wpis(w.zdalny.r[k]); });
        }
        if (moje) for (var id in moje) if (konto() === kto) await wyslijPlik(G, w.zdalny.p, id, moje[id]);
        if (a.pliki) await pliki_(G, a, w.zdalny.p, kto);
        if (konto() !== kto) return 'konto';
        // nowy dokument rozłożony na części; na Dysk idzie tylko część, której treść się zmieniła (albo której tam jeszcze nie ma)
        var nowe = {};
        function doCzesci(c) { return nowe[c] || (nowe[c] = { v: 1, r: {}, p: {} }); }
        Object.keys(w.zdalny.r).forEach(function (k) { doCzesci(czesc(k)).r[k] = w.zdalny.r[k]; });
        Object.keys(w.zdalny.p).forEach(function (id) { doCzesci(czesc(id)).p[id] = w.zdalny.p[id]; });
        var zapisane = {}, noweZnaki = {};
        Object.keys(znane).forEach(function (c) { if (!nowe[c] && !czesci[c].some(function (f) { return zbedne.indexOf(f.id) >= 0; })) { zapisane[c] = znane[c]; noweZnaki[c] = znaki[c]; } });
        for (var c2 in nowe) {
          var nd = nowe[c2];
          noweZnaki[c2] = znaki[c2] || '';
          if (glowne[c2] && znane[c2] && stabilny(nd) === stabilny(znane[c2]) && !czesci[c2].some(function (f) { return zbedne.indexOf(f.id) >= 0; })) { zapisane[c2] = nd; continue; }
          pilnuj();
          var tresc = new Blob([JSON.stringify(nd)], { type: 'application/json' });
          var wynik = glowne[c2] ? await G.updateFile(glowne[c2], tresc) : await G.uploadFile(folder, nazwa + '.' + c2 + '.json', tresc, { oestDane: nazwa });
          await policz(tresc.size);
          noweZnaki[c2] = znakPlikow([wynik]); zapisane[c2] = nd; // Dysk oddaje czas zmiany i sumę: następnym razem bez pobierania
        }
        for (var z = 0; z < zbedne.length; z++) await G.removeFile(zbedne[z]).catch(function () {}); // blad-ok: best-effort cleanup, a failed removal retries next sync
        // dawny „nazwa.json” – treść jest już w częściach; usuwany tylko, gdy od odczytu nikt go nie zmienił (stara wersja apki na drugim
        // urządzeniu mogła w tym czasie dopisać dane – wtedy zostaje i następna synchronizacja wczyta go znowu)
        if (usun.length) {
          var teraz2 = await listaFolderu(G);
          for (var u = 0; u < usun.length; u++) {
            var by = dawne.filter(function (f) { return f.id === usun[u]; })[0], jest = teraz2.filter(function (f) { return f.id === usun[u]; })[0];
            if (jest && znakPlikow([jest]) && znakPlikow([jest]) === znakPlikow([by])) await G.removeFile(usun[u]).catch(function () {}); // blad-ok: best-effort cleanup, a failed removal retries next sync
          }
        }
        // wszystko z tej różnicy jest na Dysku; zapis właściciela w tym czasie złapie następna różnica (zmiana() → jeden())
        Object.keys(w.przyjmij).forEach(function (k) { st.r[k] = w.przyjmij[k]; });
        // baza scalania: rekord, który jest teraz tutaj w tej samej wersji co na Dysku (nieprzyjęte zapisy z innego urządzenia – bez zmian)
        var nb = Object.assign({}, baza);
        Object.keys(w.zdalny.r).forEach(function (k) {
          var e = w.zdalny.r[k], L = st.r[k];
          if (!L || L.h !== e.h || !!L.u !== !!e.u) return;
          if (e.u || e.w === undefined) delete nb[k]; else nb[k] = { h: e.h, w: e.w };
        });
        st.b = nb;
        st.wyslij = 0; st.zn = noweZnaki; st.zc = zapisane; delete st.znak; delete st.zd;
        await zapiszStan(klucz, st);
        delete niewyslane[nazwa];
        if (a.uzupelnij) await a.uzupelnij(function (id) { return pobierz(G, id); }, function (props) { return G.findFile('', '', props); }).catch(function () {}); // blad-ok: optional fill step, the next sync tries again
        return zmienione.length ? 'dane' : 'ok';
      });
    }

    // pliki (nagrania): wysyłane raz, pobierane, gdy ich brak; indeks w dokumencie magazynu: p = { id: { d: id na Dysku, t: typ } }
    async function pliki_(G, a, p, kto) {
      var zmiana = false, mam = ((await a.pliki.lista()) || []).map(String), potrzebne = (await a.pliki.potrzebne()) || [];
      for (var i = 0; i < mam.length; i++) {
        var id = String(mam[i]);
        if (p[id] || konto() !== kto) continue;
        var blob = await a.pliki.czytaj(id); if (!blob) continue;
        if (await wyslijPlik(G, p, id, blob)) zmiana = true;
      }
      for (var j = 0; j < potrzebne.length; j++) {
        var x = String(potrzebne[j]);
        if (!p[x] || mam.indexOf(x) >= 0 || konto() !== kto) continue;
        try { await a.pliki.zapisz(potrzebne[j], await pobierzPlik(G, p, x)); }
        catch (e) { if (!/404/.test(String(e && e.message))) throw e; }
      }
      return zmiana;
    }

    // co najwyżej jedna synchronizacja na 30 s: wcześniejsza prośba czeka do końca odstępu (magazyny z kolejnych próśb się sumują)
    function uruchom(nazwy, powod) {
      var czekac = zaIle(ostatniStart, deps.teraz());
      if (czekac > 0) {
        if (!odlozone) { odlozone = { nazwy: {}, powod: powod }; deps.pozniej(function () { var o = odlozone; odlozone = null; uruchom(Object.keys(o.nazwy), o.powod); }, czekac); }
        nazwy.forEach(function (n) { odlozone.nazwy[n] = 1; });
        if (powod !== 'zmiana') odlozone.powod = powod; else odlozone.zmiana = true;
        oglos();
        return Promise.resolve(0);
      }
      ostatniStart = deps.teraz();
      return kolej(async function () {
        var G = google(), lista = null, ok = 0, dane = [];
        urz = await stanUrzadzenia(); // stan urządzenia na świeżo w każdym przebiegu: wznowienie samo, gdy miejsce wróci albo sieć się zmieni
        pobraneTeraz = 0;
        await wczytajRuch();
        if (powod !== 'zmiana' && !limitDzis() && G && N().online() && konto() && await G.ready('drive')) {
          try { lista = await G.background(function () { return listaFolderu(G); }); }
          catch (e) { blad = String(e && e.message || e); if (/404/.test(blad)) foldery = { konto: '' }; } // lista nieczytelna: szacunek zostaje z poprzedniego razu
        }
        if (lista) szacunek = await szacuj(lista);
        if (maloMiejsca(szacunek.pobrac)) { wstrzymane = 'miejsce'; oglos(); return 0; } // pauza: żaden magazyn nie startuje, następny przebieg sam wznawia
        wstrzymane = '';
        for (var i = 0; i < nazwy.length; i++) {
          try {
            var r = await jeden(nazwy[i], powod, lista);
            if (r === 'ok' || r === 'dane') ok++;
            if (r === 'dane') dane.push(nazwy[i]);
          } catch (e) {
            blad = String(e && e.message || e); // błąd jednego magazynu nie zatrzymuje reszty; dane zostają lokalnie i pójdą następnym razem
            if (/404/.test(blad)) foldery = { konto: '' };
          }
        }
        if (ok) { ostatniaCzas = new Date(deps.teraz()).toISOString(); blad = ''; await zapiszStan('ostatnia|' + konto(), ostatniaCzas).catch(function () {}); } // blad-ok: best-effort timestamp write, the next success rewrites it
        oglos(dane.length ? dane : null); // dane = magazyny zmienione z innego urządzenia: otwarte ekrany wczytują je od nowa
        return ok;
      });
    }

    function zarejestruj(nazwa, a) { if (!/^[\w-]{1,60}$/.test(nazwa) || !a || typeof a.odczyt !== 'function' || typeof a.zapis !== 'function') throw Error('SYNC_ADAPTER'); adaptery[nazwa] = a; }
    return {
      configure: function (o) { if (o && o.google) deps.google = o.google; },
      zarejestruj: zarejestruj,
      dokument: function (nazwa, o) {
        var cfg = { tablice: o.tablice || [], mapy: o.mapy || [], pomin: o.pomin || [], pominPola: o.pominPola || {} };
        zarejestruj(nazwa, {
          odczyt: async function () { return rozloz(await o.czytaj(), cfg); },
          zapis: async function (zmiany) { await o.zmien(function (doc) { return zloz(doc, zmiany, cfg); }); },
          plikiOsobno: !!o.plikiOsobno
        });
      },
      zmiana: function (nazwa) {
        if (!adaptery[nazwa]) return;
        if (czekaj[nazwa]) deps.przestan(czekaj[nazwa]);
        czekaj[nazwa] = deps.pozniej(function () { delete czekaj[nazwa]; uruchom([nazwa], 'zmiana'); }, CISZA);
        oglos();
      },
      // wyjście z apki: zgłoszone zmiany idą od razu, bez czekania na ciszę (odstęp 30 s nadal obowiązuje)
      wypchnij: function () {
        var n = Object.keys(czekaj);
        n.forEach(function (x) { deps.przestan(czekaj[x]); delete czekaj[x]; });
        return n.length ? uruchom(n, 'zmiana') : Promise.resolve(0);
      },
      teraz: function () { return uruchom(Object.keys(adaptery), 'start'); },
      ostatnia: function () { return ostatniaCzas; },
      lampka: lampka,
      szacunek: function () { return szacunek; },
      blad: function () { return blad; },
      wczytaj: function () {
        var kto = konto();
        return Promise.all([kto ? czytajStan('ostatnia|' + kto).catch(function () { return ''; }) : '', wczytajRuch()]).then(function (x) { // blad-ok: unreadable timestamp leaves the last sync unknown
          if (typeof x[0] === 'string' && x[0] && konto() === kto) ostatniaCzas = x[0];
          oglos(); return ostatniaCzas;
        });
      },
      magazyny: function () { return Object.keys(adaptery); }
    };
  }

  function createBrowser(w) {
    // Ustawienia → Konto (czas ostatniej synchronizacji), lampka „Dysk” w pasku i otwarte ekrany (dane z innego urządzenia): jedno zdarzenie
    function ogloszenie(detail) { try { w.dispatchEvent(new w.CustomEvent('oest:synchronizacja', { detail: detail })); } catch (e) {} } // blad-ok: best-effort event dispatch, the sync already happened
    var api = create({
      konto: function () { return w.OESTKonto ? w.OESTKonto.email() : ''; }, // moduly/konto
      baza: N().baza(w.indexedDB, 'oest-synchronizacja', function (d) { d.createObjectStore('stan'); }, 'SYNC_STORAGE'), // moduly/narzedzia
      teraz: function () { return Date.now(); },
      pozniej: function (fn, ms) { return w.setTimeout(fn, ms); },
      przestan: function (t) { w.clearTimeout(t); },
      zmienione: ogloszenie,
      // wolne miejsce i sieć taryfowa: natywnie z OESTUrzadzenie (syn01), w przeglądarce z navigator.connection; brak = limit bez kontroli miejsca
      urzadzenie: function () { var C = w.Capacitor; var P = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.OESTUrzadzenie; return P ? P.stan() : Promise.resolve({ wolne: null, calkowite: null, taryfowa: !N().wifi() }); }
    });
    // kiedy: start apki (po wczytaniu strony – wszystkie magazyny już zgłoszone), powrót do apki, powrót sieci; po zapisie – zmiana();
    // wyjście z apki – zaległe zmiany od razu
    function start() { api.wczytaj(); w.setTimeout(function () { api.teraz(); }, 1500); }
    if (w.document && w.document.readyState === 'complete') start(); else w.addEventListener('load', start);
    if (w.document) w.document.addEventListener('visibilitychange', function () { if (w.document.visibilityState === 'visible') api.teraz(); else api.wypchnij(); });
    w.addEventListener('online', function () { api.teraz(); });
    return api;
  }

  return { create: create, createBrowser: createBrowser, scal: scal, scalPola: scalPola, roznice: roznice, rozloz: rozloz, zloz: zloz, wygrywa: wygrywa, stabilny: stabilny, koduj: koduj, dekoduj: dekoduj,
    zaIle: zaIle, dolicz: dolicz, ponadLimit: ponadLimit, znakPlikow: znakPlikow, ODSTEP: ODSTEP, LIMIT: LIMIT, czesc: czesc, CZESCI: CZESCI };
});
