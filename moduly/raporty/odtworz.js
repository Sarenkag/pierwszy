/* Odzyskiwanie raportów z kopii zapasowej (moduly/raporty, zadania bk05–bk06, Grzegorz 15/12/2026): czysta logika
 * wyboru raportów po okresie i rodzaju, pakowania plików do paczek listownych i przebieg odzysku z Dysku.
 * Przebieg bierze cały świat ze zewnątrz (deps), więc moduł sam nie dotyka sieci ani DOM, a testy dają fake'i.
 *
 * Apka woła: OESTOdtworz.rodzaj(r)                          → 'reactive' | 'ppm'
 *            OESTOdtworz.wybierz(lista, { od, do, reactive, ppm }) → { wybrane, bezDaty }
 *            OESTOdtworz.paczki(pliki, max)                 → { paczki, zaDuze }
 *            OESTOdtworz.uruchom({ od, do, reactive, ppm, pdf, word, firmowy, prywatny, telefon }, deps) → Promise
 *
 * deps przebiegu: { google(), listaDysku(), pobierz(id), zip(pliki), wyslij({ files, toList }), adresy(), naTelefon(name, bytes), kroki(tytul) }
 *   google()      → true, gdy Drive jest zalogowany;
 *   listaDysku()  → [{ name, folder, json, pdf, word }] – id plików jednego raportu na Dysku (data i rodzaj są w .json);
 *   pobierz(id)   → bajty pliku, zip(pliki) → bajty jednego zipa, adresy() → { me, priv }, kroki(tytul) → okienko kroków.
 *   Plik w przebiegu to { name, bytes: rozmiar, dane: bajty }; paczka jedzie do maila jako { name, dane }, do telefonu
 *   jako naTelefon(nazwa, dane).
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OESTOdtworz = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // Gmail bierze 25 MB na maila, a base64 dokłada tercję – dlatego paczka nie przekracza 18 MB
  var MAX = 18 * 1048576;

  /* Ten sam podział na rodzaje co reactiveR w przegladarce.js: meta.type albo folder „Reactive”, reszta to PPM. */
  function rodzaj(r) {
    return (r.meta && r.meta.type) === 'reactive' || (r.folder || [])[0] === 'Reactive' ? 'reactive' : 'ppm';
  }

  // dzień raportu jako YYYY-MM-DD w czasie lokalnym (r.at bywa liczbą ms albo tekstem ISO)
  function dzien(at) {
    var d = new Date(at);
    if (!at || isNaN(d.getTime())) return '';
    var m = d.getMonth() + 1, dz = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (dz < 10 ? '0' + dz : dz);
  }

  /* Zakres od–do domknięty (porównanie tekstu YYYY-MM-DD). Raport bez daty wraca osobno, żeby apka nazwała go wprost. */
  function wybierz(lista, o) {
    o = o || {};
    var wybrane = [], bezDaty = [];
    (lista || []).forEach(function (r) {
      var d = dzien(r.at);
      if (!d) { bezDaty.push(r); return; }
      if (o.od && d < o.od) return;
      if (o.do && d > o.do) return;
      if (o[rodzaj(r)]) wybrane.push(r);
    });
    return { wybrane: wybrane, bezDaty: bezDaty };
  }

  /* Paczki w kolejności wejścia, każda najwyżej max bajtów; plik sam większy od max dostaje swoją paczkę. */
  function paczki(pliki, max) {
    max = max || MAX;
    var out = [], zaDuze = [], paczka = [], w = 0;
    function zamknij() { if (paczka.length) { out.push(paczka); paczka = []; w = 0; } }
    (pliki || []).forEach(function (p) {
      var b = p.bytes || 0;
      if (b > max) { zamknij(); out.push([p]); zaDuze.push(p); return; }
      if (w + b > max) zamknij();
      paczka.push(p); w += b;
    });
    zamknij();
    return { paczki: out, zaDuze: zaDuze };
  }

  // ---------- przebieg odzysku (bk06) ----------
  var biezacy = null, oknoKrokow = null, krokTeraz = '';

  function opis(e) { return String((e && e.message) || e || ''); }
  function rozmiar(b) { return b ? (b.byteLength || b.length || 0) : 0; }

  /* Przebieg odzysku: krok po kroku w okienku kroków. Raport, którego plików nie da się dowieźć, nie zatrzymuje
   * przebiegu – trafia na koniec listy niezrobionych z powodem. Drugie wywołanie w trakcie nie startuje drugiego przebiegu. */
  function uruchom(o, deps) {
    o = o || {};
    if (biezacy) {
      if (oknoKrokow && !oknoKrokow.otwarte()) oknoKrokow.start(krokTeraz); // okienko kroków zamyka jedno stuknięcie – otwieramy je z powrotem
      return biezacy;
    }
    oknoKrokow = deps.kroki(globalThis.OESTT('Odzyskiwanie raportów', 'Recovering reports'));
    var nieudane = [];
    function krok(t, fn) { krokTeraz = t; return oknoKrokow.krok(t, fn); }
    function nieZrobiono(name, powod) { nieudane.push({ name: name, powod: powod }); }
    function listaNieZrobionych() { return nieudane.map(function (x) { return x.name + ' – ' + x.powod; }).join('; '); }
    function wynik(ok) { return { ok: ok, nieudane: nieudane }; }
    biezacy = (async function () {
      try {
        if (!(await krok(globalThis.OESTT('Konto Google', 'Google account'), function () { return deps.google(); }))) {
          oknoKrokow.blad(globalThis.OESTT('Nie zalogowano do Google', 'Not signed in to Google')); return wynik(false);
        }
        var naDysku = await krok(globalThis.OESTT('Raporty na Dysku', 'Reports on Drive'), function () { return deps.listaDysku(); });
        // data i rodzaj raportu są dopiero w jego .json – awaria odczytu jednego raportu nie przerywa przebiegu
        var raporty = await krok(globalThis.OESTT('Daty i rodzaje raportów', 'Report dates and kinds'), async function () {
          var out = [];
          for (var i = 0; i < (naDysku || []).length; i++) {
            var e = naDysku[i];
            try {
              var surowe = await deps.pobierz(e.json), d = JSON.parse(typeof surowe === 'string' ? surowe : new TextDecoder().decode(surowe));
              out.push({ name: e.name, folder: e.folder, at: d.at, meta: d.meta, pliki: { pdf: e.pdf, word: e.word } });
            } catch (err) { nieZrobiono(e.name, opis(err)); }
          }
          return out;
        });
        var wybor = await krok(globalThis.OESTT('Zaznaczone raporty', 'Ticked reports'), function () { return wybierz(raporty, o); });
        wybor.bezDaty.forEach(function (r) { nieZrobiono(r.name, globalThis.OESTT('Brak daty raportu', 'No report date')); });
        if (!wybor.wybrane.length) {
          oknoKrokow.blad(nieudane.length ? globalThis.OESTT('Nie zrobiono: ', 'Not done: ') + listaNieZrobionych() : globalThis.OESTT('Nie znaleziono raportów z tego okresu', 'No reports found for this period'));
          return wynik(false);
        }
        var pliki = [];
        await krok(globalThis.OESTT('Pobieranie plików', 'Downloading files'), async function () {
          for (var i = 0; i < wybor.wybrane.length; i++) {
            var r = wybor.wybrane[i], typy = [], pobrane = [];
            if (o.pdf) typy.push({ konca: '.pdf', id: r.pliki.pdf });
            if (o.word) typy.push({ konca: '.docx', id: r.pliki.word });
            try {
              for (var j = 0; j < typy.length; j++) {
                if (!typy[j].id) continue;
                var bajty = await deps.pobierz(typy[j].id);
                if (!rozmiar(bajty)) throw Error(globalThis.OESTT('Pusty plik na Dysku', 'Empty file on Drive'));
                if (rozmiar(bajty) > MAX) throw Error(globalThis.OESTT('Za duży plik', 'File too big'));
                pobrane.push({ name: r.name + typy[j].konca, bytes: rozmiar(bajty), dane: bajty });
              }
              if (!pobrane.length) throw Error(globalThis.OESTT('Brak plików', 'No files'));
            } catch (e) { nieZrobiono(r.name, opis(e)); continue; }
            pliki = pliki.concat(pobrane);
          }
        });
        var paczkiDoWyslane = await krok(globalThis.OESTT('Pakowanie paczek', 'Packing parcels'), async function () {
          var p = paczki(pliki), out = [];
          for (var i = 0; i < p.paczki.length; i++) {
            out.push({ nazwa: 'OEST-raporty-' + (o.od || '') + '-' + (o.do || '') + '-' + (i + 1) + '.zip', dane: await deps.zip(p.paczki[i]) });
          }
          return out;
        });
        var dostarczone = 0;
        await krok(globalThis.OESTT('Wysyłka paczek', 'Sending parcels'), async function () {
          var adresy = await deps.adresy(), mile = [];
          if (o.firmowy && adresy.me) mile.push(adresy.me);
          if (o.prywatny && adresy.priv) mile.push(adresy.priv);
          for (var i = 0; i < paczkiDoWyslane.length; i++) {
            var paczka = paczkiDoWyslane[i];
            for (var j = 0; j < mile.length; j++) await deps.wyslij({ files: [{ name: paczka.nazwa, dane: paczka.dane }], toList: [mile[j]] });
            if (o.telefon) await deps.naTelefon(paczka.nazwa, paczka.dane);
            dostarczone += mile.length + (o.telefon ? 1 : 0);
          }
        });
        if (!dostarczone) nieZrobiono(globalThis.OESTT('Raporty', 'Reports'), globalThis.OESTT('brak odbiorcy – nic nie wysłano', 'no recipient – nothing sent'));
        if (nieudane.length) { oknoKrokow.blad(globalThis.OESTT('Nie zrobiono: ', 'Not done: ') + listaNieZrobionych()); return wynik(false); }
        oknoKrokow.gotowe(globalThis.OESTT('Odzyskano raporty.', 'Reports recovered.'));
        return wynik(true);
      } catch (e) {
        oknoKrokow.blad(opis(e));
        return wynik(false);
      }
    })().finally(function () { biezacy = null; oknoKrokow = null; });
    return biezacy;
  }

  return { rodzaj: rodzaj, wybierz: wybierz, paczki: paczki, uruchom: uruchom };
});
