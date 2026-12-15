/* Odzyskiwanie raportów z kopii zapasowej (moduly/raporty, zadanie bk05, Grzegorz 15/12/2026): czysta logika
 * wyboru raportów po okresie i rodzaju oraz pakowania plików do paczek listownych. Bez sieci i bez DOM.
 *
 * Apka woła: OESTOdtworz.rodzaj(r)                          → 'reactive' | 'ppm'
 *            OESTOdtworz.wybierz(lista, { od, do, reactive, ppm }) → { wybrane, bezDaty }
 *            OESTOdtworz.paczki(pliki, max)                 → { paczki, zaDuze }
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

  return { rodzaj: rodzaj, wybierz: wybierz, paczki: paczki };
});