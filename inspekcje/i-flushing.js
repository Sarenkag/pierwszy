"use strict";
// i-flushing.js – Weekly Flushing TA/TB/P: tydzień i lista kranów.
// Korzysta ze wspólnych nazw całej strony (pliki 2–16 z tabeli w docs/podzial-modulow.md); ładować w kolejności z index.html.
// Nie ruszać: lista kranów jest w rodzaje.js/flush.js – tu tylko wyświetlana.
  // ---------- Weekly Flushing (TA/TB/P): tydzień, formularz elektroniczny, lista kranów ----------
  var fl = { on: false, week: 0, open: {}, taps: [] };
  // zdjęcie wypełnionego formularza (osobny przycisk w inspekcji, Grzegorz 04/11) – w raporcie na końcu, po zdjęciach z inspekcji
  function sheetPhotos() { return photos.filter(function (p) { return p.sheet; }); }
  function tapPhotos(i) { return photos.filter(function (p) { return p.tap === i; }); }
  function genPhotos() { return photos.filter(function (p) { return p.tap == null && !p.sheet; }); } // zdjęcia ogólne (bez kranu / punktu, nie formularz)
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
    var heads = {}, at = 0; (F.groups || []).forEach(function (g) { heads[at] = g.name; at += g.n; });
    $("flWeek").value = fl.week;
    // układ pytań, wariant B (Grzegorz 25.11.2026, „tak” 28.11.2026): kran / punkt = klocek Pytanie, grupa = karta GrupaPytan
    var przyciski = [{ stan: "yes", tekst: "Yes", klasa: "ok" }, { stan: "no", tekst: "No", klasa: "fail" }, { stan: "na", tekst: "N/A", klasa: "na" }];
    var edycja = !!(window.OESTAparat && OESTAparat.available()), grupy = [];
    F.taps.forEach(function (name, i) {
      var t = fl.taps[i], odczyt = (F.odczyty || []).indexOf(name) >= 0, tekst = F.etykieta ? name.replace(new RegExp(F.etykieta), "") : name;
      if (heads[i] != null || !grupy.length) grupy.push({ nazwa: heads[i] || "", wiersze: [], rozwinieta: false });
      var g = grupy[grupy.length - 1], r = { i: i, stan: t.state, tekst: tekst, etykieta: name, przyciski: przyciski, powody: [], edycja: edycja,
        zdjecia: tapPhotos(i).map(function (p) { var n = photos.indexOf(p); return { i: n, url: p.url, alt: window.OESTT("Zdjęcie ", "Photo ") + (n + 1) }; }),
        notatka: { tekst: t.note, zawsze: odczyt, odczyt: odczyt, podpowiedz: odczyt ? window.OESTT("Odczyt", "Reading") : window.OESTT("Notatka (trafi do kolumny NOTES)", "Note (goes to the NOTES column)") } };
      g.wiersze.push(r);
      if (t.state === "no" || r.zdjecia.length || t.note) g.rozwinieta = true; // na start rozwinięta tylko karta, w której coś jest
    });
    widokInspekcji("flList", "fragment", { rodzaj: "flush", grupy: grupy }, function (co, i, x, y) {
      var t = fl.taps[i]; if (!t) return;
      if (co === "zdjecie") akcjaZdjecia(x, y);
      else if (co === "notatka") t.note = x; // bez odświeżania widoku (wpisywanie), szkic zapisuje się sam
      else if (co === "odpowiedz") { t.state = x; renderFlush(); updateFormHint(); }
    });
  }
  $("flOn").addEventListener("change", function () { fl.on = this.checked; renderFlush(); updateFormHint(); });
  function flushReport(w) {
    var F = cur.type.flush;
    return { points: !!F.points, ui: F.ui || "", summary: F.summary || null, statement: F.statement || null, podtytul: F.podtytul || "", etykieta: F.etykieta || "", col: F.col, groups: F.groups || null, strefy: F.strefy || null, wzorBasic: F.wzorBasic || "", building: F.building, title: F.title, year: w.getFullYear(), month: w.getMonth(), week: fl.week, date: w, noDate: !dateOn(), name: val("podpis"),
      taps: F.taps.map(function (n, i) { return { name: n, state: fl.taps[i].state, note: (fl.taps[i].note || "").trim() }; }) };
  }

  $("flWeek").addEventListener("change", function () { fl.week = +this.value; renderFlush(); updateFormHint(); });
