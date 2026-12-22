// Weekly Flushing (TA / TB / P): wypełnianie wspólnego wzoru Word (moduly/wzory/flush.docx) — czyste funkcje, bez DOM.
// Tydzień miesiąca wybiera inżynier (apka nie liczy go z daty, Grzegorz 02/11/2026).
(function (root) {
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var LABEL = { yes: "Yes", no: "No", na: "N/A" };
  var GREEN = "92D050";
  var tools = root.OESTNarzedzia || (typeof require === "function" && require("../moduly/narzedzia/narzedzia.js"));
  if (!tools || !tools.esc || !tools.pad) throw Error("FLUSH_NARZEDZIA_BRAK"); // strażnik: bez modułu narzędzi nie ma esc i pad (audyt 15/12/2026)
  var x = tools.esc, pad = tools.pad; // moduly/narzedzia (audyt nr 53)
  // d: { noDate (Date odznaczone), building: "A"|"B"|"Pavilion", year, month (0–11), week (1–5), date: Date, name, taps: [{ name, state, note }] }
  function fill(xml, d) {
    var parts = xml.split("<!--ROW-->");
    if (parts.length !== 3) throw Error("FLUSH_TPL");
    if (!(d.week >= 1 && d.week <= 5)) throw Error("FLUSH_WEEK"); // tydzień nie wybrany (start = 0): pola tygodnia nie istnieją, a podsumowanie udaje sukces
    var dateTxt = d.noDate ? "" : pad(d.date.getDate()) + "." + pad(d.date.getMonth() + 1) + "." + d.date.getFullYear(); // „Date” odznaczone w nagłówku → puste
    var rows = d.taps.map(function (t) {
      var v = { o: t.name, c11: d.name, c12: t.note || "" };
      v["c" + (2 * d.week - 1)] = LABEL[t.state] || "";
      v["c" + 2 * d.week] = t.state === "na" ? "" : dateTxt;
      return parts[1].replace(/\{(o|c\d+)\}/g, function (_, k) { return x(v[k] || ""); });
    }).join("");
    var out = parts[0] + rows + parts[2];
    for (var i = 0; i < 6; i++) {
      out = out.split("{y" + i + "}").join(String(d.year + i)).split("{yf" + i + "}").join(i === 0 ? GREEN : "auto");
    }
    for (var m = 11; m >= 0; m--) out = out.split("{mf" + m + "}").join(m === d.month ? GREEN : "auto");
    return out;
  }
  function header(xml, building) { var tower = building.length === 1; return tower ? xml.split("{twr}").join("TOWER").split("{bld}").join(x(building)) : xml.split("{twr}").join(x(building.toUpperCase())).split(" {bld}").join("").split("{bld}").join(""); }
  function summary(d) {
    var no = d.taps.filter(function (t) { return t.state === "no"; }).length, na = d.taps.filter(function (t) { return t.state === "na"; }).length;
    return no ? no + " outlet(s) not flushed – record in the Fault and Remedial Actions Log" : "All outlets flushed" + (na ? " (" + na + " N/A)" : "");
  }

  // ---- basic form Flushing ze strefami (Grzegorz 21/11/2026, wzory moduly/wzory/flush-basic-*.docx) ----
  // Zdanie pod strefami, bajt w bajt od Grzegorza: wszystkie krany Yes → ALL, inaczej (No albo N/A) → PART.
  var STATEMENT = {
    all: "All listed Outlets flushed in accordance with the site Legionella Control procedures. Water drawn through each to prevent stagnation.",
    part: "Outlets marked as flushed were flushed in accordance with the site Legionella Control procedures. Water drawn through each to prevent stagnation."
  };
  // f: { taps:[{name,state,note}], strefy:[[nazwa,[krany]]] } → pola wzoru: ok/no/na/note i (numer kranu na liście, od 1), zone k, statement
  function basicPola(f) {
    var o = {}, all = true;
    f.taps.forEach(function (t, i) {
      var n = i + 1; o["ok" + n] = t.state === "yes" ? "\u2611" : ""; o["no" + n] = t.state === "no" ? "\u2612" : ""; o["na" + n] = t.state === "na" ? "N/A" : "";
      o["note" + n] = t.note ? " \u2013 " + t.note : ""; if (t.state !== "yes") all = false;
    });
    (f.strefy || []).forEach(function (z, k) {
      var idx = z[1].map(function (nm) { for (var i = 0; i < f.taps.length; i++) if (f.taps[i].name === nm) return i; throw Error("FLUSH_ZONE"); });
      o["zone" + (k + 1)] = idx.filter(function (i) { return f.taps[i].state === "yes"; }).length + "/" + idx.length;
    });
    var st = f.statement || [STATEMENT.all, STATEMENT.part]; // zdanie z konfiguracji typu (Generator), domyślnie Flushing
    o.statement = all ? st[0] : st[1];
    return o;
  }
  // Szkic Flushingu po zmianie listy kranów (DATA-002, uwaga Codex #187): odpowiedzi i notatki zostają przy swoich kranach.
  // Szkic z nazwami (od 21/11/2026) – po nazwie; starszy bez nazw – po kolejności, gdy lista tylko skrócona na końcu (TB: apartamenty 17–20).
  // Krany nowe na liście dostają domyślne Yes. Wynik: nowy stan formularza albo null (nie da się bezpiecznie przenieść).
  // mapaKranow: stary indeks kranu → nowy indeks albo null (kranu już nie ma na liście); null, gdy szkicu nie da się przenieść.
  // Zdjęcia usuniętych kranów stają się zwykłymi zdjęciami (widoczne i usuwalne w edytorze), nie giną i nie wiszą bez podpisu.
  // nowa lista: wszystko Yes; domyslne (Generator) = wartość wpisana od razu, do poprawy (Grzegorz 21/11/2026)
  // lista tygodnia (Water Feature): na start nic nie zaznaczone – wypełnia odczyt kartki albo inżynier (Grzegorz 04/12/2026)
  function start(F) { var t = F.taps || []; return { on: false, week: 0, names: t.map(String), taps: t.map(function (nm) { return { state: F.tydzien ? "" : "yes", note: (F.domyslne && F.domyslne[nm]) || "" }; }) }; }
  function mapaKranow(dfl, names) {
    if (!dfl || !dfl.taps || !names) return null;
    var old = dfl.names;
    if (old && old.length === dfl.taps.length) return old.map(function (n) { var i = names.indexOf(n); return i < 0 ? null : i; });
    if (!old && dfl.taps.length >= names.length) return dfl.taps.map(function (t, i) { return i < names.length ? i : null; });
    return null;
  }
  function migrujSzkic(dfl, names) {
    var m = mapaKranow(dfl, names); if (!m) return null;
    var taps = names.map(function () { return { state: "yes", note: "" }; });
    m.forEach(function (n, i) { if (n != null) taps[n] = dfl.taps[i]; });
    var out = {}; Object.keys(dfl).forEach(function (k) { out[k] = dfl[k]; });
    out.taps = taps; out.names = names.map(String); delete out.open; // rozwinięcie notatki trzyma klocek Pytanie, nie szkic (szkice sprzed 28.11.2026 miały „open”)
    return out;
  }
  // ---- Water Feature (Grzegorz 04/12/2026): tydzień z miesięcznej kartki, wiersz na dzień ----
  // W = F.tydzien { dni, tytul (tytuł kartki), kolumny: [{ nazwa, kartka, typ: "tak"|"ph"|"temp", gemma: [od, do], reczny: [od, do] }] }; pytanie nr d*kolumny+k = dzień d, kolumna k
  // dni(data, n): n dni kończących się na dacie inspekcji, od najstarszego
  function dni(data, n) { var o = []; for (var k = n - 1; k >= 0; k--) o.push(new Date(data.getFullYear(), data.getMonth(), data.getDate() - k)); return o; }
  function dataKartki(d) { return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + String(d.getFullYear()).slice(-2); } // jak na kartce: 01.12.26
  // pole liczbowe: format kolumny i przedział (zKartki = odczyt Gemmy, inaczej wpis ręczny – ten sam format, szerszy przedział) → tekst do zapisu albo null
  // ph: jedna cyfra, kropka, dwie cyfry (6.91); temp: pełne stopnie – z kartki liczba przed kropką bez zaokrąglania (10.8 → 10), ręcznie sama liczba
  function wartosc(c, v, zKartki) {
    v = String(v == null ? "" : v).trim().replace(",", ".");
    var p = zKartki ? c.gemma : c.reczny, m, n;
    if (c.typ === "ph") { if (!/^\d\.\d{2}$/.test(v)) return null; n = +v; }
    else if (c.typ === "temp") { m = (zKartki ? /^(\d{1,2})(?:\.\d+)?$/ : /^(\d{1,2})$/).exec(v); if (!m) return null; n = +m[1]; v = String(n); }
    else return null;
    return p && (n < p[0] || n > p[1]) ? null : v;
  }
  function takNie(v) { v = String(v == null ? "" : v).trim().toLowerCase(); return v === "yes" ? "yes" : v === "no" ? "no" : null; }
  // pole w porządku: kolumna „tak” ma Yes/No, liczbowa – wartość w formacie i przedziale wpisu ręcznego
  function poprawne(c, t) { return c.typ === "tak" ? !!takNie(t.state) : wartosc(c, t.note, false) !== null; }
  // pole tygodnia nr i do sprawdzenia: po odczycie kartki puste / niepewne (fl.sprawdz) albo wpis ręczny poza formatem lub przedziałem; W = null → false
  function doSprawdzenia(W, fl, i) {
    var t = W && fl && fl.taps[i]; if (!t) return false;
    var c = W.kolumny[i % W.kolumny.length];
    return !poprawne(c, t) && (c.typ !== "tak" && !!t.note || !!(fl.sprawdz && fl.sprawdz[i]));
  }
  // przesun(W, fl, data): odczyty tygodnia trzymają się swoich dat (Codex do PR 280, „tak” Grzegorza 04/12/2026). fl.koniec = ostatni dzień tygodnia,
  // do którego są wpisane; po zmianie daty inspekcji dni przesuwają się o różnicę – ta sama data zostaje z tym samym odczytem, nowe dni puste.
  // Zwraca mapę: stary indeks pytania → nowy albo null (dzień wypadł z tygodnia), gdy coś przesunięto; inaczej null. W = null → null.
  function przesun(W, fl, data) {
    if (!W || !fl || !fl.taps) return null;
    var nowy = Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()), stary = fl.koniec, n = W.kolumny.length;
    fl.koniec = nowy;
    if (stary == null || stary === nowy) return null;
    var o = Math.round((nowy - stary) / 864e5), taps = fl.taps, sp = fl.sprawdz || {}, nsp = {};
    fl.taps = taps.map(function (t, i) {
      var j = i + o * n; if (j < 0 || j >= taps.length) return { state: "", note: "" };
      if (sp[j]) nsp[i] = 1; return taps[j];
    });
    fl.sprawdz = nsp;
    return taps.map(function (t, j) { var i = j - o * n; return i < 0 || i >= taps.length ? null : i; });
  }
  // zdjęcia przy pytaniach idą za swoim pytaniem (mapa z przesun); dzień spoza tygodnia → zdjęcie ogólne (jak przy usuniętym kranie, migrujSzkic)
  function przesunZdjecia(lista, mapa) {
    if (mapa) (lista || []).forEach(function (p) { if (p && p.tap != null) { var i = mapa[p.tap]; if (i == null) delete p.tap; else p.tap = i; } });
  }
  // scal(W, odczyt, fl): drugie zdjęcie kartki (tydzień z dwóch miesięcznych kartek) – pole, którego Gemma nie odczytała, a w tygodniu jest
  // już poprawna wartość (z pierwszej kartki albo wpisana), zostaje z tą wartością (reka = sprawdzana przedziałem wpisu ręcznego)
  function scal(W, odczyt, fl) {
    var n = W.kolumny.length;
    return odczyt.map(function (dz, d) { return dz.map(function (x, k) {
      var c = W.kolumny[k], t = fl && fl.taps[d * n + k];
      if (x.v || !t || !poprawne(c, t)) return x;
      return { v: c.typ === "tak" ? t.state : t.note, sprawdz: false, reka: true };
    }); });
  }
  // opis kartki dla Gemmy (agent „kartka”, moduly/model): kolumny jak na kartce, tylko wiersze z datami tygodnia, dozwolone odpowiedzi
  function promptKartki(W, daty) {
    var kol = W.kolumny.map(function (c, k) {
      var ma = c.typ === "tak" ? 'only "yes" or "no"' : c.typ === "ph" ? "a number with one digit, a dot and two digits, e.g. 7.05" : "the number exactly as written, e.g. 12.4";
      return "- c" + (k + 1) + ' = column "' + c.kartka + '": ' + ma;
    });
    return "The photo shows a handwritten monthly sheet \"" + W.tytul + "\": a table with one row per day. " +
      "Columns from left to right: Date (written as dd.mm.yy), " + W.kolumny.map(function (c) { return c.kartka; }).join(", ") + ", Back Wash, Engineer Name.\n" +
      "Read only the rows with these dates: " + daty.map(dataKartki).join(", ") + ". Ignore all other rows and the Back Wash and Engineer Name columns.\n" +
      "For each of these dates that has a row on the sheet, return one object with the key \"date\" (dd.mm.yy, as written) and these keys:\n" + kol.join("\n") +
      "\nLeave out dates that have no row. Output a JSON array of these objects.";
  }
  // odpowiedź Gemmy → [dzień][kolumna] = { v, sprawdz }: v = "yes"/"no" albo liczba w formacie kolumny; niepewne, puste, poza formatem
  // albo przedziałem → v "" i sprawdz; dzień bez wiersza na kartce – cały do sprawdzenia; null = odpowiedź bez tablicy JSON
  function kartka(W, tekst, daty) {
    var s = String(tekst || ""), a = s.indexOf("["), b = s.lastIndexOf("]"), lista;
    if (a < 0 || b < a) return null;
    // liczby z kropką jako tekst, zanim JSON je skróci (7.50 → 7.5 nie przeszłoby formatu X.XX; przegląd 07/12/2026, pkt 2)
    try { lista = JSON.parse(s.slice(a, b + 1).replace(/(:\s*)(-?\d+\.\d+)(?=\s*[,}\]])/g, '$1"$2"')); } catch (e) { return null; }
    if (!Array.isArray(lista)) return null;
    var klucz = function (x) { var m = /^\s*(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{2}|\d{4})\s*$/.exec(String(x == null ? "" : x)); return m ? +m[1] + "." + +m[2] + "." + m[3].slice(-2) : ""; };
    var wiersze = {};
    lista.forEach(function (r) { var k = r && typeof r === "object" ? klucz(r.date) : ""; if (k && !wiersze[k]) wiersze[k] = r; });
    return daty.map(function (d) {
      var r = wiersze[d.getDate() + "." + (d.getMonth() + 1) + "." + String(d.getFullYear()).slice(-2)];
      return W.kolumny.map(function (c, k) {
        var x = r ? r["c" + (k + 1)] : null, v = r ? (c.typ === "tak" ? takNie(x) : wartosc(c, x, true)) : null;
        return { v: v || "", sprawdz: !v };
      });
    });
  }
  // dane środka „wf-basic” (moduly/wzory): pasek z tygodniem, nagłówki kolumn h1…, wiersz na dzień (data, k1…), szara ramka:
  // podsumowanie i notatki przy pytaniach (dzień · kolumna: notatka). f = flushReport (taps, tydzien, daty dd/mm/rrrr)
  function tabela(f, podsumowanie) {
    var W = f.tydzien, n = W.kolumny.length, o = { nazwa: "Week " + f.daty[0] + " \u2013 " + f.daty[f.daty.length - 1], dni: [] }, uwagi = [];
    W.kolumny.forEach(function (c, k) { o["h" + (k + 1)] = c.nazwa; });
    f.daty.forEach(function (dz, d) {
      var r = { data: dz };
      W.kolumny.forEach(function (c, k) {
        var t = f.taps[d * n + k] || {};
        r["k" + (k + 1)] = c.typ === "tak" ? LABEL[t.state] || "" : t.note || "";
        if (c.typ === "tak" && t.note) uwagi.push(dz + " \u00b7 " + c.nazwa + ": " + t.note);
      });
      o.dni.push(r);
    });
    o.szare = [podsumowanie].concat(uwagi).filter(Boolean).map(function (t) { return { tekst: t }; });
    return o;
  }
  var api = { start: start, dni: dni, wartosc: wartosc, poprawne: poprawne, doSprawdzenia: doSprawdzenia, promptKartki: promptKartki, kartka: kartka, przesun: przesun, przesunZdjecia: przesunZdjecia, scal: scal, tabela: tabela, fill: fill, migrujSzkic: migrujSzkic, mapaKranow: mapaKranow, header: header, summary: summary, basicPola: basicPola, STATEMENT: STATEMENT, MONTHS: MONTHS, LABEL: LABEL };
  if (typeof module === "object" && module.exports) module.exports = api; else root.OESTFlush = api;
})(this);
