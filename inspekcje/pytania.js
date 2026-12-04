"use strict";
// pytania.js – strona inspekcji: klocek Pytanie (układ pytań, wariant B – Grzegorz 25.11.2026, „tak” 28.11.2026; PROD-049).
// Akcje pytania checklisty (odpowiedź, powód, notatka, zdjęcia), notatki przy pytaniach i zdjęcia przy pytaniu za kluczem pytania.
// Plik obok strony (R27): korzysta ze wspólnych nazw strony inspekcji (states, rsel, susN, photos, cur…), woła je dopiero po załadowaniu całej strony.
  // klocek Pytanie.vue (przez kontroler): odpowiedź, powód, notatka i zdjęcia przy pytaniu
  var qNotes = {}; // notatka przy pytaniu (klucz pytania → tekst), w raporcie szara uwaga pod punktem
  function akcjaChecks(co, i, x, y) {
    if (co === "zdjecie") { akcjaZdjecia(x, y); return; } // też zdjęcie pomieszczenia (i = null)
    var c = cur.type.checks[i]; if (!c) return;
    if (co === "notatka") { if (String(x || "").trim()) qNotes[c.key] = x; else delete qNotes[c.key]; return; }
    if (co === "powod") {
      var arr = rsel[i] = rsel[i] || [];
      if (arr.indexOf(x) >= 0) arr.splice(arr.indexOf(x), 1); else arr.push(x);
      // jedno kliknięcie w powód = NIE z gotowym zdaniem; odznaczenie ostatniego powodu wraca na TAK
      if (arr.length) { states[i] = "fail"; delete susN[i]; }
      else if (states[i] === "fail") states[i] = "ok";
      renderChecks(); suggestOverall(); updateFormHint(); return;
    }
    if (co !== "odpowiedz") return;
    states[i] = x; delete override[i]; delete susN[i];
    if (states[i] === "ok") delete rsel[i];
    FAULTS.forEach(function (f) { if (f.key === c.key) faultsOn[f.id] = false; });
    renderChecks(); renderFaults(); suggestOverall(); updateFormHint();
  }
  // zdjęcie przy pytaniu idzie za kluczem pytania (lista pytań mogła się zmienić); pytania już nie ma → zdjęcie ogólne (undefined)
  function tapPoKluczu(tap, qk) { if (tap == null || !qk) return tap; var n = checkIdx(qk[tap]); return n < 0 ? undefined : n; }
  // notatka przy pytaniu (klocek Pytanie, układ pytań wariant B – „tak” Grzegorza 28.11.2026): szara uwaga pod tym punktem raportu
  function notatkaPytania(c, notatki) { return String((notatki || qNotes)[c.key] || "").trim(); }
  function uwagi() { return Array.prototype.filter.call(arguments, Boolean).join(" \u2013 "); }
  // zdjęcia przy pytaniu / kranie i dla klocka Pytanie (miniatury pod „Przejrzyj dodane”)
  // zdjęcie pomieszczenia (karta plant roomu, Grzegorz 04/12/2026): p.room = id pomieszczenia (c.room), bez p.tap; w raporcie podpis = nazwa pomieszczenia
  function przyPunkcie(p) { return p.tap != null || p.room != null; } // przy pytaniu / kranie / pomieszczeniu – nie ogólne
  function nazwaPomieszczenia(id) { var c = cur.type && (cur.type.checks || []).filter(function (x) { return x.room === id; })[0]; return c ? c.roomName || "" : ""; }
  function nazwaPunktu(p) { return p.tap != null ? tapName(p.tap) : p.room != null ? nazwaPomieszczenia(p.room) : ""; }
  function zdjeciaPomieszczenia(id) { return photos.filter(function (p) { return p.room === id; }).map(function (p) { var n = photos.indexOf(p); return { i: n, url: p.url, alt: window.OESTT("Zdjęcie ", "Photo ") + (n + 1) }; }); }
  function zdjeciaPytania(i) { return tapPhotos(i).map(function (p) { var n = photos.indexOf(p); return { i: n, url: p.url, alt: window.OESTT("Zdjęcie ", "Photo ") + (n + 1) }; }); }
