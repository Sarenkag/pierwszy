// Odczyt kartki tygodnia (Water Feature Checks, Grzegorz 04/12/2026) – moduł obok strony inspekcji, bez stanu strony.
//   OESTKartka.czytaj(W, daty, blob) → Promise<[dzień][kolumna] = { v, sprawdz }>: zdjęcie kartki → Gemma na telefonie (moduly/model, agent „kartka”)
//       z opisem kartki (OESTFlush.promptKartki) → wartości sprawdzone formatem i przedziałem odczytu (OESTFlush.kartka); błąd = Error z tekstem dla człowieka
//   OESTKartka.okno(W, daty, odczyt) → Promise<null | [dzień][kolumna] = wartość albo null>: okienko z całym tygodniem do poprawy (czesci/OdczytKartki.vue);
//       null = „Anuluj”; po „Zatwierdź” każde pole: "yes"/"no"/liczba w formacie kolumny albo null (puste / niepoprawne → „Sprawdź” w pytaniu).
//       Wartość z kartki sprawdzana przedziałem odczytu Gemmy, poprawiona ręcznie albo już wpisana (x.reka, OESTFlush.scal) – przedziałem wpisu ręcznego.
(function (w) {
  "use strict";
  function czytaj(W, daty, blob) {
    if (!w.OESTModel || !w.OESTModel.available()) return Promise.reject(Error(w.OESTT("Odczyt kartki działa w apce na telefonie (Gemma). Wpisz tydzień ręcznie.", "Sheet reading works in the phone app (Gemma). Fill in the week by hand.")));
    w.OESTLadowanie.show(w.OESTT("Gemma czyta kartkę…", "Gemma is reading the sheet…"));
    return w.OESTNarzedzia.blobB64(blob).then(function (b64) { return w.OESTModel.czytajKartke(w.OESTFlush.promptKartki(W, daty), b64); }).then(function (txt) {
      var r = w.OESTFlush.kartka(W, txt, daty);
      if (!r) throw Error(w.OESTT("Gemma nie odczytała kartki. Zrób zdjęcie jeszcze raz albo wpisz tydzień ręcznie.", "Gemma could not read the sheet. Take the photo again or fill in the week by hand."));
      return r;
    }).then(function (r) { w.OESTLadowanie.hide(); return r; }, function (e) { w.OESTLadowanie.hide(); throw e; });
  }
  function wynik(c, p) { return c.typ === "tak" ? (p.v === "yes" || p.v === "no" ? p.v : null) : w.OESTFlush.wartosc(c, p.v, !p.reka); }
  function okno(W, daty, odczyt) {
    var pola = odczyt.map(function (dz) { return dz.map(function (x) { return { v: x.v, reka: !!x.reka }; }); });
    var dane = function () {
      return { podpowiedz: w.OESTT("Sprawdź odczyt z kartką. Puste pola z „Sprawdź” uzupełnij albo zostaw – wpiszesz je później w dniu.", "Check the reading against the sheet. Fill in the empty fields marked “Check” or leave them – you can fill them in later in the day."),
        dni: daty.map(function (d, n) { return { nazwa: w.OESTNarzedzia.data(d), pola: W.kolumny.map(function (c, k) { var p = pola[n][k]; return { k: n + "." + k, nazwa: c.nazwa, typ: c.typ, v: p.v, sprawdz: wynik(c, p) === null }; }) }; }) };
    };
    var sl = w.OESTCzesci.sluchacze(dane), ctrl = { dane: dane, na: sl.na, akcja: function (a, k, v) {
      if (a !== "ustaw") return; var x = String(k).split("."), p = pola[+x[0]] && pola[+x[0]][+x[1]]; if (!p) return;
      p.v = String(v == null ? "" : v).trim(); p.reka = true; sl.emit();
    } };
    return w.OESTCzesci.okno("OdczytKartki", ctrl, { wyglad: "", tytul: w.OESTT("Odczyt kartki – sprawdź tydzień", "Sheet reading – check the week"), ok: w.OESTT("Zatwierdź", "Approve"), anuluj: w.OESTT("Anuluj", "Cancel") }).then(function (r) {
      if (!r || !r.ok) return null;
      return pola.map(function (dz) { return dz.map(function (p, k) { return wynik(W.kolumny[k], p); }); });
    });
  }
  w.OESTKartka = { czytaj: czytaj, okno: okno };
})(window);
