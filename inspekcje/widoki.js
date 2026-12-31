"use strict";
// widoki.js – adaptery widoków Vue strony inspekcji (dane z i-*.js → część Vue).
// Plik modułowy obok strony (R27): nazwane funkcje nie liczą się do limitu <script> strony.
// Ładować po i-rdzen.js (korzysta z cur/temps/KIND/LIMIT/tempBad/faultsOn/RD/states/...) i przed konsumentami (i-ekrany.js).
  var polaWidoki = {};
  function pokazPola(id, rodzaj, dane) {
    var widok = polaWidoki[id];
    if (!widok) {
      var sluchacze = OESTCzesci.sluchacze(dane);
      polaWidoki[id] = sluchacze;
      OESTCzesci.montuj($(id), "inspekcja/pola", { rodzaj: rodzaj, kontroler: { dane: dane, na: sluchacze.na } });
    } else widok.emit();
  }
  function tempsDane() {
    return { wiersze: !cur.type || !cur.type.temp ? [] : cur.type.slots.map(function (s, i) {
      return { i: i, blad: tempBad(s[1], temps[i]), nazwa: s[0], opis: KIND[s[1]] + " · " + LIMIT[s[1]], wartosc: temps[i], etykieta: s[0] + ", " + KIND[s[1]] };
    }) };
  }
  // Widok Vue dostaje tylko gotowe wiersze. Reguły odpowiedzi, raportu i zapisu zostają w i-checklista.js.
  var widokChecks = null, checksSluchacze = [];
  // grupy = karty klocka GrupaPytan (pomieszczenie plant roomu); lista bez pomieszczeń = jedna grupa bez nazwy (bez karty)
  // poprzednia odpowiedź pod każdym pytaniem, tylko do podglądu (zadanie pop02, Grzegorz 28/12/2026)
  var poprzednie = {}, poprzednieKlucz = "";
  function wczytajPoprzednie() {
    var klucz = cur.type.id + "|" + (cur.code || "");
    if (klucz === poprzednieKlucz) return;
    poprzednieKlucz = klucz; poprzednie = {};
    if (!window.OESTPoprzedni || !window.OESTRaporty) return;
    Promise.resolve().then(function () { return OESTRaporty.list(); }).then(function (lista) {
      if (poprzednieKlucz !== klucz) return;
      poprzednie = OESTPoprzedni.ostatnie(lista, { kod: cur.code, typ: cur.type.id });
      renderChecks();
    }).catch(function () {}); // blad-ok: the preview line is optional, the checklist works without it
  }
  function checksDane() {
    var pytania = !!cur.type.ask, cks = cur.type.checks;
    var idx = cks.map(function (c, i) { return i; });
    if (pytania) idx.sort(function (a, b) { return (states[b] === "sus") - (states[a] === "sus"); });
    var last = pytania && histOf(cur.code), edycja = !!(window.OESTAparat && OESTAparat.available()), grupy = [];
    idx.forEach(function (i) {
      var c = cks[i], st = states[i];
      var was = !!(last && (last.q.indexOf(c.key) >= 0 || (c.reasons || []).some(function (r) { return last.r.indexOf(r.id) >= 0; })));
      var rs = pytania && c.reasons && c.reasons.length && (st !== "ok" || was) ? c.reasons : [];
      var nazwa = pytania ? window.OESTT(c.q, c.qen || c.q) : c.room ? c.cp : st === "fail" ? (override[i] || c.fail) : c.ok;
      var r = {
        i: i, stan: st, tekst: nazwa, etykieta: pytania ? nazwa : "Punkt " + (i + 1),
        sugestia: pytania ? susN[i] : null, poprzednio: pytania && was ? "ostatnio NIE (" + last.d + ")" : "",
        przyciski: pytania ? [
          { stan: "ok", klasa: "ok", tekst: "TAK" }, { stan: "fail", klasa: "fail", tekst: "NIE" }
        ] : [
          { stan: "ok", klasa: "ok", tekst: "✓", etykieta: "OK" },
          { stan: "fail", klasa: "fail", tekst: "✗", etykieta: window.OESTT("Nie OK", "Not OK") },
          { stan: "na", klasa: "na", tekst: "–", etykieta: window.OESTT("Pomiń", "Skip") }
        ],
        powody: rs.map(function (r) { return { id: r.id, tekst: window.OESTT(r.pl, r.en ? r.en.charAt(0).toUpperCase() + r.en.slice(1) : r.pl), wybrany: (rsel[i] || []).indexOf(r.id) >= 0 }; }),
        zdjecia: zdjeciaPytania(i), edycja: edycja,
        notatka: { tekst: qNotes[c.key] || "", podpowiedz: window.OESTT("Notatka (trafi do raportu)", "Note (goes to the report)") }
      };
      // poprzednia odpowiedź i jej data, tylko do podglądu (zadanie pop02, Grzegorz 28/12/2026)
      var p = (typeof poprzednie === "object" && poprzednie && c.key) ? poprzednie[c.key] : null;
      if (p) { var pb = r.przyciski.filter(function (b) { return b.stan === p.stan; })[0]; r.ostatni = window.OESTT("Ostatnio: ", "Last: ") + (pb ? pb.etykieta || pb.tekst : p.stan) + " (" + p.data + ")"; } else r.ostatni = "";
      var id = !pytania && c.room ? c.room : "", g = grupy[grupy.length - 1];
      if (!g || g.id !== id) grupy.push(g = { id: id, nazwa: id ? c.roomName : "", miejsce: id ? c.roomLoc : "", wiersze: [], uwaga: null, rozwinieta: false, zdjecia: id ? zdjeciaPomieszczenia(id) : [], edycja: edycja });
        if (g.zdjecia.length) g.rozwinieta = true;
      g.wiersze.push(r);
      if (st === "fail" || r.zdjecia.length || r.notatka.tekst) g.rozwinieta = true; // na start rozwinięta tylko karta, w której coś jest
    });
    grupy.forEach(function (g) {
      if (g.id && roomFails(g.id).length) g.uwaga = { id: g.id, tekst: roomNotes[g.id] || "", podpowiedz: window.OESTT("Co jest nie tak? (trafi do raportu)", "What is wrong? (goes to the report)"), etykieta: window.OESTT("Uwagi: ", "Remarks: ") + g.nazwa };
    });
    return { grupy: grupy };
  }
  function faultsDane() {
    return { wiersze: RD.usterkiDla(cur.type).map(function (f) {
      return { id: f.id, wybrany: !!faultsOn[f.id], tekst: window.OESTT(f.pl, f.enl) };
    }) };
  }
