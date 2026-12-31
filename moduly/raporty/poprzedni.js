/* Poprzednia odpowiedź na pytanie (moduly/raporty, zadanie pop01, Grzegorz 28/12/2026): czysta funkcja, która dla
 * każdego pytania z archiwum raportów phone znajduje ostatnią odpowiedź i jej datę, idąc od najnowszego raportu.
 * Pusta odpowiedź („”) nie jest odpowiedzią, więc pytanie schodzi do starszego raportu wraz z jego datą. Moduł nie
 * dotyka sieci ani DOM – rekordy dostaje z zewnątrz (OESTRaporty.list()), a testy wołają go bezpośrednio.
 *
 * Apka woła: OESTPoprzedni.ostatnie(lista, { kod, typ }) → { pytanie: { stan, data: 'dd/mm/yyyy', t } }
 *   lista – rekordy { meta: { code, type, sentAt }, updated, at, snap: { qk, states } | null }; bierze tylko rekordy
 *   o tym kodzie i typie, których snap ma tablice qk i states; t to czas raportu: meta.sentAt, w przeciwnym razie
 *   Date.parse(updated), w przeciwnym razie at, w przeciwnym razie 0. Złe wejście daje pusty wynik – nigdy wyjątek.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OESTPoprzedni = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // czas raportu w ms: sentAt, potem tekst updated, potem at, na końcu 0 (brak daty nie może wywrócić wyboru)
  function czas(r) {
    var meta = r.meta || {};
    if (meta.sentAt) return meta.sentAt;
    var p = Date.parse(r.updated);
    if (p === p) return p; // NaN !== NaN: nieudana data odpada
    return r.at || 0;
  }

  // data jako dd/mm/yyyy w czasie lokalnym, dzień i miesiąc z zerem wiodącym
  function data(ms) {
    var d = new Date(ms);
    var m = d.getMonth() + 1, dz = d.getDate();
    return (dz < 10 ? '0' + dz : dz) + '/' + (m < 10 ? '0' + m : m) + '/' + d.getFullYear();
  }

  /* Od najnowszego raportu: pierwsze niepuste ustawienie pytania zostaje na stałe, puste („”) przechodzi dalej.
   * Złe wejście (lista nie jest tablicą, brak opts, rekordy bez pasujących pól) daje pusty wynik – nigdy wyjątek. */
  function ostatnie(lista, opts) {
    var wynik = {};
    try {
      if (!Array.isArray(lista) || !opts) return wynik;
      var pasujace = [];
      for (var j = 0; j < lista.length; j++) {
        var r = lista[j] || {}, meta = r.meta || {}, snap = r.snap;
        if (meta.code !== opts.kod || meta.type !== opts.typ) continue;
        if (!snap || !Array.isArray(snap.qk) || !Array.isArray(snap.states)) continue;
        pasujace.push({ t: czas(r), qk: snap.qk, states: snap.states });
      }
      pasujace.sort(function (a, b) { return b.t - a.t; }); // od najnowszego do najstarszego
      for (var i = 0; i < pasujace.length; i++) {
        var e = pasujace[i];
        for (var k = 0; k < e.qk.length; k++) {
          if (Object.prototype.hasOwnProperty.call(wynik, e.qk[k])) continue; // najnowsze ustawienie jest już w wyniku
          var stan = e.states[k];
          if (typeof stan !== 'string' || !stan) continue; // puste znaczy „brak odpowiedzi”
          wynik[e.qk[k]] = { stan: stan, data: data(e.t), t: e.t };
        }
      }
    } catch (err) { /* czysta funkcja: zamiast wyjątku pusty wynik */ }
    return wynik;
  }

  return { ostatnie: ostatnie };
});
