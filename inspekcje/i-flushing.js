"use strict";
// i-flushing.js – Weekly Flushing TA/TB/P: tydzień i lista kranów.
// Korzysta ze wspólnych nazw całej strony (pliki 2–16 z tabeli w docs/podzial-modulow.md); ładować w kolejności z index.html.
// Nie ruszać: lista kranów jest w rodzaje.js/flush.js – tu tylko wyświetlana.
  // ---------- Weekly Flushing (TA/TB/P): tydzień, formularz elektroniczny, lista kranów ----------
  var fl = { on: false, week: 0, open: {}, taps: [] };
  // zdjęcie wypełnionego formularza (osobny przycisk w inspekcji, Grzegorz 04/11) – w raporcie na końcu, po zdjęciach z inspekcji
  function sheetPhotos() { return photos.filter(function (p) { return p.sheet; }); }
  function tapPhotos(i) { return photos.filter(function (p) { return p.tap === i; }); }
  function genPhotos() { return photos.filter(function (p) { return !przyPunkcie(p) && !p.sheet; }); } // zdjęcia ogólne (bez kranu / punktu / pomieszczenia, nie formularz)
  function recipientsFor(n) { return window.OESTSender && OESTSender.recipients ? OESTSender.recipients(n) : { list: cfg.email ? [cfg.email] : [], me: cfg.email }; }
  function renderFlush() {
    var F = cur.type && cur.type.flush;
    if (!F) { widokInspekcji("flList", "fragment", { rodzaj: "flush", grupy: [] }); return; }
    if (fl.taps.length !== F.taps.length) fl = OESTFlush.start(F);
    $("flOn").checked = fl.on; $("flList").inert = !fl.on;
    // lista punktów (AOV): bez tygodnia, nagłówki grup (klapy), inne podpowiedzi
    $("flWeekL").hidden = $("flWeek").hidden = !!F.points;
    if (F.ui === "checks") { // lista potwierdzeń (Weekly Spa Checks, Weekly Generator Check): bez przycisków AOV; podpowiedź z konfiguracji typu
      $("flOnL").textContent = window.OESTT("Lista sprawdzeń (z apki)", "Check list (in the app)");
      $("flHint").textContent = F.hint ? window.OESTT(F.hint[0], F.hint[1]) : window.OESTT("Zaznacz, co potwierdzasz (domyślnie Yes). Do raportu idzie lista i zdjęcia z plant roomów. Zdjęcie kartki nie jest wymagane – przycisk „Formularz” zostaje na zaś.", "Mark what you confirm (Yes by default). The report gets the list and the plant room photos. A form photo is not required – the “Form” button stays just in case.");
    } else {
    $("flOnL").textContent = F.points ? window.OESTT("Lista przycisków (sprawdzenie z apki)", "Call point list (check in the app)") : window.OESTT("Formularz elektroniczny", "Electronic form");
    $("flHint").textContent = F.points ? window.OESTT("„Nasz raport” w ⚙ obok Wyślij wyłączony: do raportu idą tylko zdjęcia kartki. Włączony: w raporcie jest też tabela przycisków (Yes = klapy otworzyły się z tego przycisku i zamknęły po resecie) i zdjęcia przy przyciskach.", "“Our report” in ⚙ next to Send off: only photos of the paper form go to the report. On: the report also has a call point table (Yes = vents opened from this call point and closed after reset) and photos per call point.") :
      window.OESTT("„Nasz raport” w ⚙ obok Wyślij wyłączony: do raportu idą tylko zdjęcia wypełnionych kartek. Włączony: idzie wypełniony formularz Word, zdjęcia kartek są dodatkiem.", "“Our report” in ⚙ next to Send off: only photos of the filled-in forms go to the report. On: the filled-in Word form goes, with form photos as an extra.");
    }
    // lista tygodnia (Water Feature, Grzegorz 04/12/2026): karta = dzień z datą (7 dni do daty inspekcji), pytanie = kolumna kartki
    var W = F.tydzien, daty = W ? OESTFlush.dni(reportDate(), W.dni) : null;
    var heads = {}, at = 0; (F.groups || []).forEach(function (g, k) { heads[at] = daty ? NZ.data(daty[k]) : g.name; at += g.n; });
    $("flWeek").value = fl.week;
    // układ pytań, wariant B (Grzegorz 25.11.2026, „tak” 28.11.2026): kran / punkt = klocek Pytanie, grupa = karta GrupaPytan
    var przyciski = [{ stan: "yes", tekst: "Yes", klasa: "ok" }, { stan: "no", tekst: "No", klasa: "fail" }, { stan: "na", tekst: "N/A", klasa: "na" }], takNie = przyciski.slice(0, 2);
    var edycja = !!(window.OESTAparat && OESTAparat.available()), grupy = [];
    F.taps.forEach(function (name, i) {
      var t = fl.taps[i], odczyt = (F.odczyty || []).indexOf(name) >= 0, tekst = F.etykieta ? name.replace(new RegExp(F.etykieta), "") : name;
      var c = W ? W.kolumny[i % W.kolumny.length] : null; // kolumna kartki: „tak” = tylko Yes / No, liczba = samo pole odczytu
      if (heads[i] != null || !grupy.length) grupy.push({ nazwa: heads[i] || "", wiersze: [], rozwinieta: false });
      var g = grupy[grupy.length - 1], r = { i: i, stan: t.state, tekst: tekst, etykieta: name, przyciski: c ? (c.typ === "tak" ? takNie : []) : przyciski, powody: [], edycja: edycja,
        zdjecia: zdjeciaPytania(i), sugestia: c && doSprawdzenia(i) ? window.OESTT("Sprawdź", "Check") : "",
        notatka: { tekst: t.note, zawsze: odczyt, odczyt: odczyt, podpowiedz: c && odczyt ? (c.typ === "ph" ? window.OESTT("Odczyt, np. 7.05", "Reading, e.g. 7.05") : window.OESTT("Pełne stopnie, np. 12", "Whole degrees, e.g. 12")) :
          odczyt ? window.OESTT("Odczyt", "Reading") : window.OESTT("Notatka (trafi do kolumny NOTES)", "Note (goes to the NOTES column)") } };
      g.wiersze.push(r);
      // na start rozwinięta tylko karta, w której coś jest; dzień tygodnia – gdy jest ✗ albo pole do sprawdzenia (liczby są w każdym dniu)
      if (t.state === "no" || r.zdjecia.length || (c ? r.sugestia : t.note)) g.rozwinieta = true;
    });
    widokInspekcji("flList", "fragment", { rodzaj: "flush", grupy: grupy }, function (co, i, x, y) {
      var t = fl.taps[i]; if (!t) return;
      if (co === "zdjecie") akcjaZdjecia(x, y);
      else if (co === "notatka") { var przed = doSprawdzenia(i); t.note = x; if (doSprawdzenia(i) !== przed) renderFlush(); } // bez odświeżania przy każdej literze (tylko gdy zmienia się „Sprawdź”), szkic zapisuje się sam
      else if (co === "odpowiedz") { t.state = x; renderFlush(); updateFormHint(); }
    });
  }
  $("flOn").addEventListener("change", function () { fl.on = this.checked; renderFlush(); updateFormHint(); });
  // lista tygodnia: daty kart idą za datą inspekcji
  ["change", "ionChange"].forEach(function (ev) { $("dzien").addEventListener(ev, function () { if (cur.type && cur.type.flush && cur.type.flush.tydzien) renderFlush(); }); });
  // pole tygodnia do sprawdzenia: po odczycie kartki puste / niepewne (fl.sprawdz) albo wpis ręczny poza formatem lub przedziałem
  function doSprawdzenia(i) {
    var W = cur.type && cur.type.flush && cur.type.flush.tydzien, t = fl.taps[i]; if (!W || !t) return false;
    var c = W.kolumny[i % W.kolumny.length];
    return !OESTFlush.poprawne(c, t) && (c.typ !== "tak" && !!t.note || !!(fl.sprawdz && fl.sprawdz[i]));
  }
  // Odczyt kartki (Water Feature, Grzegorz 04/12/2026): po zdjęciu kartki („Formularz”) Gemma na telefonie czyta 7 dni (moduly/model, agent „kartka”);
  // apka sprawdza każdą wartość (OESTFlush.kartka) i pokazuje cały tydzień w okienku do poprawy – dopiero „Zatwierdź” wpisuje do pytań.
  var czytamKartke = false;
  function czytajKartke(ph) {
    var W = cur.type && cur.type.flush && cur.type.flush.tydzien; if (!W || !ph || !ph.blob || czytamKartke) return;
    if (!window.OESTModel || !OESTModel.available()) { $("sheetInfo").textContent = window.OESTT("Odczyt kartki działa w apce na telefonie (Gemma). Wpisz tydzień ręcznie.", "Sheet reading works in the phone app (Gemma). Fill in the week by hand."); return; }
    var tok = formSeq, daty = OESTFlush.dni(reportDate(), W.dni); czytamKartke = true;
    OESTLadowanie.show(window.OESTT("Gemma czyta kartkę…", "Gemma is reading the sheet…"));
    NZ.blobB64(ph.blob).then(function (b64) { return OESTModel.czytajKartke(OESTFlush.promptKartki(W, daty), b64); }).then(function (txt) {
      var r = OESTFlush.kartka(W, txt, daty);
      if (!r) throw Error(window.OESTT("Gemma nie odczytała kartki. Zrób zdjęcie jeszcze raz albo wpisz tydzień ręcznie.", "Gemma could not read the sheet. Take the photo again or fill in the week by hand."));
      OESTLadowanie.hide();
      if (tok === formSeq) return poprawTydzien(W, daty, r);
    }).catch(function (e) {
      OESTLadowanie.hide();
      if (tok === formSeq) $("sheetInfo").textContent = window.OESTBledy ? OESTBledy.text(e) : e.message;
    }).then(function () { czytamKartke = false; });
  }
  // okienko z całym tygodniem (część OdczytKartki.vue): wartość z kartki sprawdzana przedziałem odczytu Gemmy, poprawiona ręcznie – przedziałem wpisu ręcznego;
  // „Zatwierdź” wpisuje poprawne pola, reszta zostaje pusta z „Sprawdź”; „Anuluj” nic nie zmienia
  function poprawTydzien(W, daty, odczyt) {
    var pola = odczyt.map(function (dz) { return dz.map(function (x) { return { v: x.v, reka: false }; }); });
    function wynik(c, p) { return c.typ === "tak" ? (p.v === "yes" || p.v === "no" ? p.v : null) : OESTFlush.wartosc(c, p.v, !p.reka); }
    function dane() {
      return { podpowiedz: window.OESTT("Sprawdź odczyt z kartką. Puste pola z „Sprawdź” uzupełnij albo zostaw – wpiszesz je później w dniu.", "Check the reading against the sheet. Fill in the empty fields marked “Check” or leave them – you can fill them in later in the day."),
        dni: daty.map(function (d, n) { return { nazwa: NZ.data(d), pola: W.kolumny.map(function (c, k) { var p = pola[n][k]; return { k: n + "." + k, nazwa: c.nazwa, typ: c.typ, v: p.v, sprawdz: wynik(c, p) === null }; }) }; }) };
    }
    var sl = OESTCzesci.sluchacze(dane), ctrl = { dane: dane, na: sl.na, akcja: function (a, k, v) {
      if (a !== "ustaw") return; var x = String(k).split("."), p = pola[+x[0]] && pola[+x[0]][+x[1]]; if (!p) return;
      p.v = String(v == null ? "" : v).trim(); p.reka = true; sl.emit();
    } };
    return OESTCzesci.okno("OdczytKartki", ctrl, { wyglad: "", tytul: window.OESTT("Odczyt kartki – sprawdź tydzień", "Sheet reading – check the week"), ok: window.OESTT("Zatwierdź", "Approve"), anuluj: window.OESTT("Anuluj", "Cancel") }).then(function (r) {
      if (!r || !r.ok) return;
      var n = W.kolumny.length; fl.sprawdz = {};
      pola.forEach(function (dz, d) { dz.forEach(function (p, k) {
        var c = W.kolumny[k], i = d * n + k, t = fl.taps[i], v = wynik(c, p); if (!t) return;
        if (c.typ === "tak") t.state = v || ""; else t.note = v || "";
        if (v === null) fl.sprawdz[i] = 1;
      }); });
      renderFlush(); updateFormHint(); scheduleDraft();
    });
  }
  function flushReport(w) {
    var F = cur.type.flush;
    return { points: !!F.points, ui: F.ui || "", summary: F.summary || null, statement: F.statement || null, dane: F.dane || null, etykieta: F.etykieta || "", col: F.col, groups: F.groups || null, strefy: F.strefy || null, wzorBasic: F.wzorBasic || "", building: F.building, title: F.title, year: w.getFullYear(), month: w.getMonth(), week: fl.week, date: w, noDate: !dateOn(), name: val("podpis"),
      tydzien: F.tydzien || null, daty: F.tydzien ? OESTFlush.dni(w, F.tydzien.dni).map(NZ.data) : null, // lista tygodnia: daty wierszy tabeli w raporcie
      taps: F.taps.map(function (n, i) { return { name: n, state: fl.taps[i].state, note: (fl.taps[i].note || "").trim() }; }) };
  }

  $("flWeek").addEventListener("change", function () { fl.week = +this.value; renderFlush(); updateFormHint(); });
