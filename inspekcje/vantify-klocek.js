/* „Open Vantify” z klocka inspekcji (Weekly Generator Check, Grzegorz 21/11/2026 16:31: „założyć zlecenie przez Vantify… zdjęcie formularza,
   nasz basic form uzupełniony z danymi i zdjęcia”). Ta sama ścieżka co Reactive (app/www/reactive-vantify.js, OESTReactiveVantify.open):
   podgląd Summary / Description do poprawy przed wysłaniem, zlecenie, potem przy zleceniu pliki: zdjęcie kartki, nasz Basic form (PDF), zdjęcia;
   „⚠ Vantify” dosyła brakujące. Stan zlecenia zapamiętany dla tej inspekcji i dnia – drugi raz tego samego nie założy.
   Typ włącza przycisk polem vantify: true (ppm.js). Strona podaje: $, T, zbuduj (buildAll), dzien (data → rrrr-mm-dd), blad (tekst błędu)
   i stan() = { typ, tryb (tylko „one” – raport na urządzenie), ppm, data, raport (flushReport), blokada („Wyślij” zablokowane), zajete, szkic (szkic + termin PPM: ta inspekcja w tym terminie) }. */
(function (w) {
  'use strict';
  var o = null, draft = null, ostatni = '';
  function on(s) { return !!(o && w.OESTReactiveVantify && s.tryb === 'one' && s.typ && s.typ.flush && s.typ.flush.vantify); }
  function klucz(s) { return 'oest-vt-' + ((s.ppm && s.ppm.id) || s.typ.id || s.typ.flush.title) + '-' + o.dzien(s.data); }
  function wczytaj(s) { var d = {}; try { var t = w.localStorage.getItem(klucz(s)); if (t) d.vantify = JSON.parse(t); } catch (e) {} /* blad-ok: unreadable stored order, the block starts with none */ return d; }
  function zapisz() {
    var s = o.stan();
    try {
      if (draft.vantify && s.szkic && !draft.vantify.szkic) draft.vantify.szkic = s.szkic;
      if (draft.vantify) { w.localStorage.setItem(klucz(s), JSON.stringify(draft.vantify)); if (draft.vantify.priority) w.localStorage.setItem('oest-vt-prio', draft.vantify.priority); }
      else w.localStorage.removeItem(klucz(s));
    } catch (e) { o.$('vtHint').textContent = o.blad(e); }
    var S = w.OESTSynchronizacja; if (S) S.zmiana('vantify-klocek'); // synchronizacja telefon ↔ tablet (moduly/synchronizacja)
    return Promise.resolve();
  }
  // Synchronizacja przez Dysk (Grzegorz 05/12/2026): stan zleceń Vantify z klocków (oest-vt-…) i ostatni priorytet – tablet nie założy drugi raz tego samego
  (function () {
    var S = w.OESTSynchronizacja; if (!S) return;
    S.zarejestruj('vantify-klocek', {
      odczyt: function () { var out = {}; for (var i = 0; i < w.localStorage.length; i++) { var k = w.localStorage.key(i); if (k && k.indexOf('oest-vt-') === 0) out[k] = w.localStorage.getItem(k); } return out; },
      zapis: function (zmiany) { Object.keys(zmiany).forEach(function (k) { if (k.indexOf('oest-vt-') !== 0) return; try { if (zmiany[k] === null) w.localStorage.removeItem(k); else w.localStorage.setItem(k, String(zmiany[k])); } catch (e) {} /* blad-ok: one key of the sync write fails, the next sync retries */ }); }
    });
  })();
  // zmiana daty w tym samym szkicu (przegląd 07/12/2026, pkt 5) przenosi założone zlecenie pod nową datę; tylko stan założony z tego szkicu, nowa data bez własnego stanu
  function przenies(s) { if (!on(s)) return; var k = klucz(s), stary = ostatni; ostatni = k; if (!stary || stary === k || stary.slice(0, -10) !== k.slice(0, -10) || !s.szkic) return; try { var t = w.localStorage.getItem(stary), v = t && JSON.parse(t); if (!v || v.szkic !== s.szkic || w.localStorage.getItem(k)) return; w.localStorage.setItem(k, t); w.localStorage.removeItem(stary); } catch (e) { return; } /* blad-ok: unreadable stored job, nothing is moved */ var S = w.OESTSynchronizacja; if (S) S.zmiana('vantify-klocek'); }
  function render() {
    if (!o) return;
    var s = o.stan(), b = o.$('vtBtn'); przenies(s); b.hidden = o.$('vtHint').hidden = !on(s); if (b.hidden) return; // bez klocka z Vantify ani przycisku, ani miejsca na komunikat
    draft = wczytaj(s);
    var V = w.OESTReactiveVantify, st = V.state(draft), v = draft.vantify || {}, nowe = st === 'none' || st === 'pending';
    b.disabled = nowe && s.blokada; // jak „Wyślij”: bez zdjęcia kartki i w trakcie zdjęć nie zakłada
    b.textContent = nowe ? 'Open Vantify' : V.photosMissing(draft) ? '⚠ Vantify #' + v.id + ' · ' + o.T('pliki ', 'files ') + (v.photos.seen || []).length + '/' + v.photos.hrefs.length : '✓ Vantify #' + v.id;
  }
  // Description = to samo co raport: Generator details, punkty z odczytami, zdanie z szarej tabelki (po angielsku jak raport)
  function opis(f) {
    var st = f.statement || ['', ''], all = f.taps.every(function (t) { return t.state === 'yes'; });
    var lines = f.taps.map(function (t) { return t.name + ': ' + (t.state === 'yes' ? 'Yes' : t.state === 'no' ? 'No' : 'N/A') + (t.note ? ' – ' + t.note : ''); });
    var dane = f.dane ? [f.dane.naglowek + ':'].concat(f.dane.pary.map(function (p) { return p[0] + ': ' + p[1]; }), ['']) : []; // stałe parametry (Generator details)
    return dane.concat(lines, [all ? st[0] : st[1]]).filter(Boolean).join('\n');
  }
  // pliki w kolejności z prośby: zdjęcie kartki, nasz Basic form (PDF), zdjęcia; raport budowany od nowa z bieżącego formularza
  function plik(j) {
    var pdf = !!j.bytes;
    return (pdf ? Promise.resolve(new Blob([j.bytes], { type: 'application/pdf' })) : fetch(j.url).then(function (x) { return x.blob(); })).then(function (bl) {
      var type = pdf ? 'application/pdf' : bl.type || 'image/jpeg', ext = pdf ? 'pdf' : /png/.test(type) ? 'png' : 'jpg';
      return w.OESTVoice.base64(bl).then(function (d) { return { id: j.id, b64: d, name: j.title.replace(/[^A-Za-z0-9 –-]/g, '').replace(/ /g, '-') + '.' + ext, title: j.title, type: type }; });
    });
  }
  function pliki() {
    return o.zbuduj().then(function (r) {
      var pics = r.pics || [], job = [], out = [];
      var pdf = (r.files || []).filter(function (f) { return /\.pdf$/.test(f.name) && (f.name === r.name + '.pdf' || f.name === r.name + ' - report.pdf'); })[0];
      pics.filter(function (p) { return p.sheet; }).forEach(function (p, i) { job.push({ id: 'sheet' + i, title: 'Generator check form ' + (i + 1), url: p.url }); });
      if (pdf) job.push({ id: 'report', title: r.name, bytes: pdf.bytes });
      pics.filter(function (p) { return !p.sheet; }).forEach(function (p, i) { job.push({ id: 'photo' + i, title: 'Photo ' + (i + 1), url: p.url }); });
      return job.reduce(function (pr, j) { return pr.then(function () { return plik(j).then(function (f) { out.push(f); }); }); }, Promise.resolve())
        .then(function () { return out; })
        .finally(function () { pics.forEach(function (p) { URL.revokeObjectURL(p.url); }); if (r.logoUrl) URL.revokeObjectURL(r.logoUrl); });
    });
  }
  function ctx() {
    return { get draft() { return draft; }, L: o.T, render: render, persist: zapisz, photos: pliki,
      message: function (t) { o.$('vtHint').textContent = t || ''; },
      english: function (co, extra) { return Promise.resolve(co === 'start' || co === 'end' ? extra || '' : String(co || '')); },
      lastPriority: function () { try { return w.localStorage.getItem('oest-vt-prio') || ''; } catch (e) { return ''; } },
      grupa: o.stan().typ.flush.grupaVantify || '' }; // Job Group z opisu typu (ppm.js, np. Generator)
  }
  function klik() {
    var s = o.stan(), b = o.$('vtBtn');
    if (!on(s) || s.zajete) return;
    draft = wczytaj(s); draft.title = s.typ.flush.title + ' ' + s.data.toLocaleDateString('en-GB'); draft.note = opis(s.raport);
    b.disabled = true;
    Promise.resolve().then(function () { return w.OESTReactiveVantify.open(ctx()); })
      .catch(function (e) { o.$('vtHint').textContent = o.blad(e); })
      .then(function () { b.disabled = false; render(); });
  }
  // po „Wyślij” w każdej inspekcji (Grzegorz 05/12/2026: „Oba, ale zostaw opcję dodania raportu bez zamykania zlecenia… w każdej inspekcji”):
  // zamknij zlecenie Vantify z raportem i oznacz Gotowa / dodaj raport do zlecenia bez zamykania / tylko wyślij. Bez numeru zlecenia albo bez PDF:
  // Gotowa / tylko wyślij. it = pozycja kolejki (pdf, name, job), stan = stan maila, gotowa() = „✓ Zakończ inspekcję” strony. Nic nie kasuje.
  function poWyslaniu(it, stan, gotowa, data) {
    var T = w.OESTT, O = w.OESTOkna, V = w.OESTReactiveVantify, nr = it && it.job, vt = !!(nr && it.pdf && it.pdf.length && V && V.raport);
    if (!O || !O.wybor) return Promise.resolve('');
    var opcje = vt ? [{ tekst: T('Zakończ i zamknij zlecenie Vantify #', 'Finish and close Vantify job #') + nr, wartosc: 'zamknij' },
      { tekst: T('Dodaj raport do Vantify #', 'Add the report to Vantify job #') + nr + T(' bez zamykania', ' without closing'), wartosc: 'dodaj' }]
      : [{ tekst: T('Zakończ inspekcję (Gotowa)', 'Finish the inspection (Ready)'), wartosc: 'gotowa' }];
    opcje.push({ tekst: T('Tylko wyślij – inspekcja zostaje otwarta', 'Just send – the inspection stays open'), wartosc: 'nic' });
    return O.wybor({ tytul: T('Raport: ', 'Report: ') + stan + T('. Co dalej z inspekcją?', '. What next with the inspection?'), opcje: opcje }).then(function (v) {
      if (v === 'gotowa') return Promise.resolve(gotowa()).then(function () { return ''; });
      if (v !== 'zamknij' && v !== 'dodaj') return '';
      return V.raport({ id: nr, pdf: it.pdf, name: it.name + '.pdf', title: it.name, zamknij: v === 'zamknij', data: data }).then(function (r) {
        // wynik w okienku, które zostaje do „OK” (podpowiedź pod formularzem nadpisuje „Zakończ inspekcję”)
        if (O.komunikat) O.komunikat({ tytul: 'Vantify #' + nr, tresc: r.tekst, przyciski: [{ text: 'OK', role: 'ok' }] }).catch(function () {}); // blad-ok: the result text is returned to the caller
        return r.ok && v === 'zamknij' ? Promise.resolve(gotowa()).then(function () { return r.tekst; }) : r.tekst;
      });
    }).catch(function (e) { return o && o.blad ? o.blad(e) : String(e); });
  }
  function init(opt) { o = opt; o.$('vtBtn').addEventListener('click', klik); var dz = o.$('dzien'); if (dz) ['change', 'ionChange', 'ionValueChange'].forEach(function (ev) { dz.addEventListener(ev, render); }); render(); }
  w.OESTVantifyKlocek = { init: init, render: render, opis: opis, poWyslaniu: poWyslaniu };
})(window);
