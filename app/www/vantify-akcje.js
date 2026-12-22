// Przyciski Vantify na karcie Reactive (Grzegorz 18/11/2026 „Tak”, PROD-038): założenie zlecenia, Commence + Complete z Job Sheet,
// odczyt statusu. Zapytania idą przez telefon wprost do serwera Vantify (VantifyPlugin.request, Grzegorz 29/11/2026 „Tak”);
// login, hasło i klucz zostają w telefonie (VantifyApi), ekran apki ich nie widzi.
// Skąd wiemy, co wysłać: zapis „Zbadaj” 18/11/2026. Commence, Complete z plikiem i Files → Add są w apce wbudowane z tego zapisu
// (Grzegorz 20/11/2026: „całe badanie jest zapisane” – bez nauki w oknie). Założenie (create) potrzebuje wartości, które zapis
// ukrył (kontakt, grupa, wykonawca), więc uczy się raz z okna Vantify; „Send update” nie ma w zapisie – też raz z okna.
// Wzór nauczony w oknie (bez Summary, Description, dat i plików) ma pierwszeństwo przed wbudowanym.
// Przebieg zamknięcia (twardy warunek Grzegorza 10/11/2026, PROD-035): świeży odczyt i porównanie z kartą → różnica = stop;
// Commence (gdy trzeba) → plik Job Sheet → Complete → ponowny odczyt: status zamknięty i plik przy zleceniu.
// Statusy Vantify z zapisu 18/11: approval_pending → acknowledged (_links.commence) → commenced (_links.complete) → completed (final).
// W testach (node) eksportuje czyste funkcje przez module.exports. Te same funkcje dokleja do siebie bot Vantify (tools/bot-vantify, Apps Script).
(function (g) {
  var OPS = { create: /\/sites\/\d+\/jobs\/reactive$/, commence: /\/sites\/\d+\/jobs\/\d+\/workflow\/operation\/commence$/, complete: /\/sites\/\d+\/jobs\/\d+\/workflow\/operation\/complete$/, attach: /\/sites\/\d+\/jobs\/\d+\/files$/, update: /\/sites\/\d+\/jobs\/\d+\/messages$/ };
  var API = /^https:\/\/[a-z0-9-]+-api\.cafm\.vantify\.com\//i;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function op(m, u) {
    if (String(m).toUpperCase() !== "POST" || !API.test(String(u))) return "";
    var p = String(u).split("?")[0];
    for (var k in OPS) if (OPS[k].test(p)) return k;
    return "";
  }
  // wzór zapytania: bez tekstów i plików tego zlecenia; próbka formatu daty zostaje (_date), żeby wysyłać daty tak samo jak strona
  function wzor(kind, body) {
    if (!body || typeof body !== "object" || !OPS[kind]) return null;
    var b = clone(body);
    if (kind === "create") { delete b.summary; delete b.description; b.files = { links: [] }; }
    if (kind === "commence") { b._date = typeof b.onSiteDate === "string" ? b.onSiteDate : ""; delete b.onSiteDate; b.files = { links: [] }; }
    if (kind === "complete") {
      b._date = typeof b.completionDate === "string" ? b.completionDate : ""; delete b.completionDate;
      var f = Array.isArray(b.files) ? b.files.filter(function (x) { return x && x._links && x._links.documentType; }) : [];
      if (!f.length) return null; // bez pliku z typem dokumentu nie wiadomo, jak dołączyć Job Sheet
      // wzór z załącznika Job Sheet (nazwa „REACTIVE …”), nie z przypadkowego pierwszego (np. zdjęcia) – przegląd Codex #146;
      // niejednoznacznie (różne typy dokumentów, żaden nie jest Job Sheet) = bez wzoru, następne zamknięcie znowu w oknie
      var typ = function (x) { return x._links.documentType.href; }, one = function (a) { return a.length && a.every(function (x) { return typ(x) === typ(a[0]); }); };
      var js = f.filter(function (x) { return /^REACTIVE\b/i.test(String(x.title || "")) || /^REACTIVE\b/i.test(String(x.filename || "")); });
      if (one(js)) f = js; else if (!one(f)) return null;
      var it = f[0]; delete it.id; delete it.title; delete it.description; delete it.documentDate; delete it.formFile; it._links.file = { href: "" };
      b._file = it; b.files = [];
    }
    // dodanie pliku do istniejącego zlecenia (Files → Add, zapis „Zbadaj” 18/11): bez tytułu, opisu i pliku; próbka daty zostaje
    if (kind === "attach") {
      if (!b._links || typeof b._links !== "object") return null;
      b._date = typeof b.documentDate === "string" ? b.documentDate : "";
      delete b.id; delete b.title; delete b.description; delete b.documentDate; b._links.file = { href: "" };
    }
    // wiadomość do zlecenia („Send update”, Grzegorz 20/11/2026): wzór bez treści; bez pola body nie wiadomo, gdzie wstawić tekst
    if (kind === "update") { if (typeof b.body !== "string") return null; delete b.body; }
    return b;
  }
  // ---------- wzory wbudowane z zapisu „Zbadaj” 18/11/2026 ----------
  // Commence: {_links:{}, files:{links:[]}, onSiteDate} (job 3056375, 204). Complete: {_links:{}, escalationFiles, assets, completionDate,
  // files:[{_links:{file, documentType}, tags, id, title, visibility, documentDate, expiresAt, notifyExpiry, isStatutory, userTags, description}]} (204).
  // Files → Add: {_links:{file, documentType}, tags, id, title, visibility, isContract, documentDate, expiresAt, isStatutory, userTags,
  // notifyExpiry, isJobFile, description, applicableTo} (job 3066755, 201, typ dokumentu id 3). Job Sheet = wymagany typ zlecenia (id 1).
  // Zapis dat jak w odpowiedziach Vantify. „visibility” zawsze „partnerships” = Partnership w formularzu Files → Add (Grzegorz 26/11/2026:
  // „visibility zawsze musi być partnership”; bez niej plik nie pokazuje się w zakładce Files zlecenia – #3084943 vs #3084946).
  var VISIBILITY = "partnerships", SAMPLE = "2026-11-05T15:54:17+00:00", JOB_SHEET = "/documenttypes/1", PHOTO = "/documenttypes/3";
  function built(kind, o) {
    o = o || {};
    var file = { tags: { tags: [] }, id: null, visibility: VISIBILITY, expiresAt: null, notifyExpiry: false, isStatutory: false, userTags: [] };
    if (kind === "commence") return { _links: {}, files: { links: [] }, _date: SAMPLE, _built: 1 };
    if (kind === "complete") { file._links = { file: { href: "" }, documentType: { href: o.docType || JOB_SHEET } }; return { _links: {}, escalationFiles: { links: [] }, assets: {}, files: [], _date: SAMPLE, _file: file, _built: 1 }; }
    if (kind === "attach") { file._links = { file: { href: "" }, documentType: { href: PHOTO } }; file.isContract = null; file.isJobFile = false; file.applicableTo = []; file._date = SAMPLE; file._built = 1; return file; }
    // wiadomość do zlecenia z zapisu 25/11/2026 (job 3084366): POST /sites/N/jobs/N/messages {"body":"<tekst>"} → 201 (Grzegorz 27/11/2026: bez okna „pierwszy raz”)
    if (kind === "update") return { _built: 1 };
    return null;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  // data w tym samym zapisie co próbka ze strony Vantify (ISO z „Z” albo z przesunięciem strefy, z sekundami lub bez)
  function fmt(d, sample) {
    var s = String(sample || ""), iso = d.toISOString();
    if (/Z$/.test(s)) return /\.\d+Z$/.test(s) ? iso : iso.replace(/\.\d+Z$/, "Z");
    if (/T\d\d:\d\d(:\d\d)?[+-]\d\d:?\d\d$/.test(s)) {
      var o = -d.getTimezoneOffset(), sign = o < 0 ? "-" : "+", a = Math.abs(o), colon = /[+-]\d\d:\d\d$/.test(s) ? ":" : "", sec = /T\d\d:\d\d:\d\d/.test(s);
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()) + (sec ? ":" + pad(d.getSeconds()) : "") + sign + pad(Math.floor(a / 60)) + colon + pad(a % 60);
    }
    return iso.replace(/\.\d+Z$/, "+00:00");
  }
  function strip(t) { var b = clone(t); Object.keys(b).forEach(function (k) { if (k.charAt(0) === "_" && k !== "_links") delete b[k]; }); return b; }
  // zdjęcia przed przy zakładaniu (Grzegorz 20/11/2026: „przy zakładaniu zdjęcie i opis, Job Sheet po wykonaniu”) – pozycja jak w zapisie „Zbadaj” 18/11:
  // {_links:{file, resource}, title, filename, type, href}; file/resource z odpowiedzi POST /files
  function link(f) { return { _links: { file: f.file || { href: f.href }, resource: f.resource || {} }, title: f.title, filename: f.name, type: f.type, href: f.href }; }
  // priorytet wybrany przy zakładaniu (Grzegorz 20/11/2026: dłuższy termin niż P5); bez wyboru zostaje ten ze wzoru
  function create(t, o) { var b = strip(t); b.summary = String(o.summary || "").trim(); b.description = String(o.description || "").trim(); b.files = { links: (o.files || []).map(link) }; if (o.priority) { var was = t._links && t._links.priority && t._links.priority.href || ""; b._links = b._links || {}; b._links.priority = { href: /^https?:/.test(was) ? String(o.priority) : path(o.priority) }; } if (o.jobgroup) { var wg = t._links && t._links.jobgroup && t._links.jobgroup.href || ""; b._links = b._links || {}; b._links.jobgroup = { href: /^https?:/.test(wg) ? String(o.jobgroup) : path(o.jobgroup) }; } return b; }
  // lista priorytetów tego samego rodzaju co priorytet ze wzoru: {href, name, days, label}; dni = termin wykonania
  function hrefOf(x) { var h = x && x._links && x._links.self && (x._links.self.href || x._links.self); return typeof h === "string" ? h : ""; }
  function path(h) { return String(h || "").replace(/^https?:\/\/[^/]+/, ""); }
  function priorities(list, entityType) {
    return (Array.isArray(list) ? list : []).filter(function (p) { return p && p.active !== false && (!entityType || p.entityType === entityType) && hrefOf(p); })
      .map(function (p) { var sec = p.completePeriod && Number(p.completePeriod.period) || 0; return { href: hrefOf(p), name: String(p.name || ""), days: Math.round(sec / 86400 * 10) / 10, label: String(p.completePeriodDisplayValue || "") }; });
  }
  // Job Group przy zakładaniu (Grzegorz 26/11/2026: jego częste grupy na górze, pod nimi reszta): {href, name, parent}; podgrupa ma nazwę grupy nadrzędnej
  function jobgroups(list) {
    return (Array.isArray(list) ? list : []).filter(function (x) { return x && x.active !== false && hrefOf(x); })
      .map(function (x) { var par = x.parent || (x._links && x._links.parent) || null; return { href: hrefOf(x), name: String(x.name || x.title || ""), parent: String(par && (par.name || par.title) || "") }; });
  }
  function commence(t, o) { var b = strip(t); b.onSiteDate = fmt(o.date, t._date); b.files = { links: [] }; return b; }
  function complete(t, o) {
    var b = strip(t);
    b.completionDate = fmt(o.date, t._date);
    b.files = (o.files || []).map(function (f) { var it = clone(t._file); it.title = f.title; it.visibility = VISIBILITY; it.description = ""; it.documentDate = fmt(docDate(o.date), t._date); it._links.file = { href: f.href }; return it; });
    return b;
  }
  // dosłanie zdjęcia przed do już założonego zlecenia (przegląd Codex #166): ten sam wzór, tytuł i adres pliku z wysyłki
  // documentDate (attach i pliki przy Complete – przegląd 07/12/2026, pkt 3) nie może być późniejsza niż „teraz” Vantify (Grzegorz 21/11/2026: „documentDate: This value should be less than or equal to Nov 21, 2026, 4:51 PM”,
  // zegar telefonu minimalnie przed serwerem) – data dokumentu = 5 min wcześniej, pełna minuta; nigdy nie z przyszłości
  function docDate(d) { var t = Math.min(d instanceof Date && !isNaN(d) ? d.getTime() : Date.now(), Date.now() - 300000); return new Date(Math.floor(t / 60000) * 60000); }
  function attach(t, o) { var b = strip(t); b.title = String(o.title || ""); b.visibility = VISIBILITY; b.description = ""; b.documentDate = fmt(docDate(o.date), t._date); b._links = clone(t._links || {}); b._links.file = { href: o.href }; if (o.docType) b._links.documentType = { href: o.docType }; return b; }
  // treść odmowy Vantify w całości (Grzegorz 21/11/2026: „http400 (create)” bez powodu): komunikat, lista naruszeń
  // ({property_path|propertyPath|field, message}), błędy formularza (errors / children) albo surowy tekst odpowiedzi; do 1000 znaków
  function errText(j, raw) {
    var out = [], WRAP = /^(message|title|detail|errors|children|violations|\d+)$/;
    function add(k, m) { var t = (k ? k + ": " : "") + String(m).trim(); if (String(m).trim() && out.indexOf(t) < 0) out.push(t); }
    function walk(v, k, d) {
      if (v == null || d > 8) return;
      if (typeof v === "string") return add(k, v);
      if (typeof v !== "object") return;
      if (Array.isArray(v)) return v.forEach(function (x) { walk(x, k, d + 1); });
      var f = v.property_path || v.propertyPath || v.field;
      if (f && (v.message || v.title)) return add(String(f), v.message || v.title);
      Object.keys(v).forEach(function (n) { if (n !== "_links" && n !== "code" && n !== "status" && n !== "type") walk(v[n], WRAP.test(n) ? k : n, d + 1); });
    }
    if (j && typeof j === "object") walk(j, "", 0);
    else if (typeof raw === "string") add("", raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " "));
    return out.join("; ").slice(0, 1000);
  }
  function message(t, o) { var b = strip(t); b.body = String(o.text || "").trim(); return b; }
  // świeży odczyt przed zamknięciem: to samo zlecenie, otwarte, zatwierdzone, ta sama nazwa co na karcie
  function check(job, exp) {
    if (!job || Number(job.id) !== Number(exp.id)) return "other";
    if (job.is_final_status) return "final";
    if (job.status === "approval_pending") return "approval";
    if (exp.summary && String(job.summary || "").trim() !== String(exp.summary).trim()) return "summary";
    if (!job._links || !(job._links.commence || job._links.complete)) return "state";
    // zlecenie wymaga innego typu dokumentu niż zapamiętany Job Sheet (np. certyfikat) → nie zgadywać, okno Vantify (przegląd Codex #146)
    if (exp.docType) { var need = docTypes(job); if (need.length && need.indexOf(exp.docType) < 0) return "doctype"; }
    return "";
  }
  function docTypes(job) {
    var r = job && job.requiredDocumentTypes, l = r && r.documentTypes; if (!r || !r.count) return [];
    l = Array.isArray(l) ? l : l && Array.isArray(l.items) ? l.items : l ? [l] : [];
    return l.map(function (d) { var h = d && d._links && d._links.self && (d._links.self.href || d._links.self); return typeof h === "string" && h.indexOf("/documenttypes/") >= 0 ? h.replace(/^https?:\/\/[^/]+/, "") : d && d.id != null ? "/documenttypes/" + d.id : ""; }).filter(Boolean);
  }
  function brief(j) { return j ? { id: j.id, status: j.status, final: !!j.is_final_status, summary: j.summary || "" } : null; }
  // ---------- zadanie przycisku Vantify (VantifyPlugin.request): wykonanie ----------
  // Ekran apki (reactive-vantify.js) woła run(zadanie, wzory, http); http(metoda, adres, treść JSON, formularz pliku) idzie przez
  // telefon wprost do serwera Vantify (Grzegorz 29/11/2026 „Tak”: bez strony Vantify w tle). Wynik: {status:"ok"|"nowzor"|"differs"|"login"|"error", …}.
  function run(a, W, http) {
   return new Promise(function (resolve) {
    a = a || {}; W = W || {};
    var site = a.site, done = false, out = resolve;
    function end(r) { if (!done) { done = true; out(r); } }
    // numer strony podaje wołacz (reactive-vantify.js); bez niego nie wiadomo, na którą stronę działać – jawny błąd, nie ukryty numer
    if (!site) return end({ status: "error", code: "site", msg: "" });
    // jedno zapytanie przez telefon (VantifyPlugin.request → VantifyApi): wynik {code, text} albo {code:0, error}
    // form (plik do magazynu Google z polityką Vantify): magazyn odpowiada „303 See Other” z adresem z polityki; telefon (VantifyApi) idzie
    // za nim jak przeglądarka i bot – bez tego plik jest tylko w Audit Trail, nie w Files (Grzegorz 05/12/2026, #3092862: Files 0)
    function req(m, u, body, form) {
      return Promise.resolve().then(function () { return http(m, u, body ? JSON.stringify(body) : null, form || null); }).then(function (r) {
        r = r || {};
        if (r.error === "login" || r.error === "bad" || r.code === 401) throw { code: "login" };
        if (r.error || !r.code) throw { code: "net" };
        var j = null; try { j = r.text ? JSON.parse(r.text) : null; } catch (e) {} // blad-ok: a body that is not JSON leaves j null
        if (r.code < 200 || r.code > 299) throw { code: "http" + r.code, msg: errText(j, r.text) };
        return j;
      }, function () { throw { code: "net" }; });
    }
    function job(id) { return req("GET", "/sites/" + site + "/jobs/" + id); }
    // czy plik (Job Sheet) jest przy zleceniu: po adresie pliku albo po tytule (przegląd Codex #146 – sprawdzane też później, przy „sprawdź”)
    function hasFile(j, title, href) {
      var fl = j && j._links && j._links.files && j._links.files.href;
      if (!fl || (!title && !href)) return Promise.resolve(false);
      return req("GET", fl).then(function (r) { var list = (r && (r.files || r.items || (r._embedded && r._embedded.files))) || []; return list.some(function (f) { return f && (href && f._links && f._links.file && f._links.file.href === href || title && f.title === title); }); }, function () { return false; });
    }
    // które z wysłanych plików (po adresie) widać przy zleceniu – jeden odczyt listy plików;
    // nieudany odczyt = null („nie wiadomo”), nie pusta lista – inaczej apka dosłałaby zdjęcia, które już są (przegląd Codex #167)
    function seenOf(j, hrefs) {
      if (!hrefs || !hrefs.length) return Promise.resolve([]);
      var fl = j && j._links && j._links.files && j._links.files.href;
      if (!fl) return Promise.resolve(null);
      return req("GET", fl).then(function (r) { var list = (r && (r.files || r.items || (r._embedded && r._embedded.files))) || [], have = list.map(function (f) { return f && f._links && f._links.file && f._links.file.href; }); return hrefs.filter(function (h) { return have.indexOf(h) >= 0; }); }, function (e) { if (e && e.code === "login") throw e; return null; });
    }
    // czy wiadomość o tej treści jest przy zleceniu (potwierdzenie „Send update”); nieudany odczyt = null
    function hasMessage(j, text) {
      var ml = j && j._links && j._links.messages && j._links.messages.href;
      if (!ml || !text) return Promise.resolve(null);
      return req("GET", ml).then(function (r) { var m = r && (r.messages || (r._embedded && r._embedded.messages)); m = Array.isArray(m) ? m : m && Array.isArray(m.items) ? m.items : m ? [m] : []; return m.some(function (x) { return x && String(x.body || "").trim() === String(text).trim(); }); }, function (e) { if (e && e.code === "login") throw e; return null; });
    }
    // wzór wbudowany odrzucony przez Vantify (4xx) = „nowzor”: apka otwiera okno Vantify i uczy się z niego (nic nie zgaduje dalej)
    function rejected(e) { return e && /^http4\d\d$/.test(e.code || "") && e.code !== "http401"; }
    // plik do Vantify jak strona: POST /files (opis) → formularz do Google Storage z polityką z odpowiedzi; wynik: adres pliku i linki
    function upload(f) {
      var size = Math.floor(String(f.b64 || "").replace(/[^A-Za-z0-9+/]/g, "").length * 3 / 4); // bez znaków „=”: dokładna liczba bajtów
      return req("POST", "/files", { title: f.title, filename: f.name, type: f.type, size: size }).then(function (r) {
        var href = r && r._links && r._links.file && r._links.file.href, remote = r && r._links && r._links.remote && r._links.remote.href, pol = r && r.policy;
        if (!href || !remote || !pol) throw { code: "upload-shape" };
        return req("POST", remote, null, { fields: pol, file: { b64: f.b64, name: f.name, type: f.type } }).then(function () { return { href: href, file: r._links.file, resource: r._links.resource || {} }; });
      });
    }
    function fail(e) { end({ status: e && e.code === "login" ? "login" : "error", code: (e && e.code) || "error", msg: (e && e.msg) || "", step: step }); }
    var step = a.op || "";
    if (a.op === "status") {
      var ids = (a.ids || []).slice(0, 20), got = [];
      return ids.reduce(function (p, id) { return p.then(function () { return job(id).then(function (j) { var b = brief(j); return (a.fileTitle ? hasFile(j, a.fileTitle).then(function (s) { b.fileSeen = s; }) : Promise.resolve()).then(function () { return a.fileHrefs ? seenOf(j, a.fileHrefs).then(function (l) { b.seenHrefs = l; }) : null; }).then(function () { return a.messageText ? hasMessage(j, a.messageText).then(function (s) { b.messageSeen = s; }) : null; }).then(function () { got.push(b); }); }, function (e) { if (e.code === "login") throw e; got.push({ id: id, error: e.code }); }); }); }, Promise.resolve())
        .then(function () { end({ status: "ok", jobs: got }); }, fail);
    }
    if (a.op === "priorities") {
      var cur = W.create && W.create._links && W.create._links.priority && W.create._links.priority.href;
      if (!cur) return end({ status: "nowzor", op: "create" });
      step = "priorities";
      var items = function (r) { return (r && (r.priorities || (r._embedded && r._embedded.priorities))) || []; };
      return req("GET", path(cur)).then(function (p) {
        var et = p && p.entityType || "";
        return req("GET", "/priorities?active=true&order=name&limit=100" + (et ? "&entityTypes=" + encodeURIComponent(et) : "")).then(function (r) {
          var list = priorities(items(r), et);
          if (!list.some(function (x) { return path(x.href) === path(cur); })) list.unshift({ href: cur, name: String(p && p.name || ""), days: priorities([p], "")[0] ? priorities([p], "")[0].days : 0, label: String(p && p.completePeriodDisplayValue || "") });
          end({ status: "ok", current: cur, list: list });
        });
      }).catch(fail);
    }
    if (a.op === "jobgroups") {
      var curG = W.create && W.create._links && W.create._links.jobgroup && W.create._links.jobgroup.href;
      if (!curG) return end({ status: "nowzor", op: "create" });
      step = "jobgroups";
      var gitems = function (r) { return (r && (r.jobgroups || r.jobGroups || (r._embedded && (r._embedded.jobgroups || r._embedded.jobGroups)))) || []; };
      return req("GET", "/jobgroups?active=true&limit=500").then(function (r) { end({ status: "ok", current: curG, list: jobgroups(gitems(r)) }); }).catch(fail);
    }
    if (a.op === "create") {
      if (!W.create) return end({ status: "nowzor", op: "create" });
      // najpierw pliki (zdjęcia przed), dopiero potem zlecenie: błąd przy plikach = zlecenie na pewno nie powstało (step "upload")
      var sent = [];
      step = "upload";
      return (a.files || []).reduce(function (p, f) { return p.then(function () { return upload(f).then(function (u) { sent.push({ href: u.href, file: u.file, resource: u.resource, title: f.title, name: f.name, type: f.type || "image/jpeg" }); }); }); }, Promise.resolve()).then(function () {
        step = "create";
        // zlecenie bez linków do zdjęć: zdjęcie w zakładaniu Vantify odrzucał („files[links][0]: File resource could not be found”,
        // Grzegorz 21/11/2026), a bez zdjęć zakładanie przechodzi. Zdjęcia (jeśli są – nie zawsze są) zaraz po założeniu do tego samego
        // numeru przez Files → Add (zapis „Zbadaj” 18/11, 201); odmowa przy zdjęciu nie cofa założenia, powód wraca w photoError
        return req("POST", "/sites/" + site + "/jobs/reactive", create(W.create, { summary: a.summary, description: a.description, files: [], priority: a.priority, jobgroup: a.jobgroup }));
      }).then(function (r) {
        var id = r && r.id, hrefs = sent.map(function (f) { return f.href; }), photoError = ""; if (!id) return end({ status: "error", code: "noid" });
        step = "check";
        // ile zdjęć widać przy zleceniu (po adresie pliku) – karta mówi, gdy czegoś brakuje
        return job(id).then(function (j) {
          var rest = sent, Wa = W.attach, now = new Date();
          // błąd przy dosyłaniu nie cofa założenia: numer wraca, brakujące zdjęcia pokaże „⚠ Vantify #nr · zdjęcia n/m”
          return (rest.length ? (Wa ? Promise.resolve() : Promise.resolve().then(function () { Wa = built("attach"); })).then(function () {
            return rest.reduce(function (p, f) { return p.then(function () { return req("POST", "/sites/" + site + "/jobs/" + id + "/files", attach(Wa, { title: f.title, href: f.href, date: now })); }); }, Promise.resolve());
          }).catch(function (e) { photoError = (e && (e.msg || e.code)) || "error"; }).then(function () { return job(id).catch(function () { return j; })/* blad-ok: the card keeps the first read when the re-read fails */; }) : Promise.resolve(j));
        }).then(function (j) {
          // po założeniu każdy błąd sprawdzenia (też wygasłe logowanie) = „nie wiadomo”, numer zlecenia zawsze wraca (przegląd Codex #167)
          return seenOf(j, hrefs).catch(function () { return null; })/* blad-ok: an unread check stays unknown, the job number still returns */.then(function (l) { var o = { status: "ok", id: id, job: brief(j), photos: sent.length, photosSeen: l ? l.length : 0, hrefs: hrefs, seenHrefs: l }; if (photoError) o.photoError = photoError; end(o); });
        }, function () { end({ status: "ok", id: id, job: { id: id, status: r.status || "" }, photos: sent.length, photosSeen: 0, hrefs: hrefs, seenHrefs: [] }); });
      }).catch(fail);
    }
    // dosłanie zdjęć przed do istniejącego zlecenia (przegląd Codex #166): wysyłka pliku → Files → Add → odczyt, co widać
    if (a.op === "attach") {
      var put = [], now = new Date(), Wa = W.attach;
      step = "read";
      return job(a.id).then(function (j) {
        if (!j || Number(j.id) !== Number(a.id)) throw { code: "other" };
        if (!Wa) Wa = built("attach");
      }).then(function () {
        step = "upload";
        return (a.files || []).reduce(function (p, f) { return p.then(function () { return upload(f).then(function (u) { step = "attach"; return req("POST", "/sites/" + site + "/jobs/" + a.id + "/files", attach(Wa, { title: f.title, href: u.href, date: now })).then(function () { put.push(u.href); step = "upload"; }); }); }); }, Promise.resolve());
      }).then(function () {
        step = "check";
        return job(a.id).then(function (j) { return seenOf(j, (a.known || []).concat(put)); }).then(function (l) { end({ status: "ok", sent: put, seenHrefs: l }); });
      }).catch(function (e) { if (!put.length && Wa && Wa._built && step === "attach" && rejected(e)) return end({ status: "nowzor", op: "attach", built: true, code: e.code, msg: e.msg || "" }); if (!put.length) return fail(e); end({ status: e && e.code === "login" ? "login" : "error", code: (e && e.code) || "error", msg: (e && e.msg) || "", step: step, sent: put }); });
    }
    // „Send update” (Grzegorz 20/11/2026): tylko gdy zlecenie nadal czeka na zatwierdzenie (notatki z zakładki Notatki – anyStatus: każde niezamknięte, 26/11/2026) i ma tę samą nazwę co karta;
    // wiadomość → ponowny odczyt, czy jest przy zleceniu
    if (a.op === "update") {
      var Wu = W.update || built("update");
      step = "read";
      return job(a.id).then(function (j) {
        if (!j || Number(j.id) !== Number(a.id)) throw { code: "other" };
        if (j.is_final_status || (!a.anyStatus && j.status !== "approval_pending")) { end({ status: "differs", why: j.is_final_status ? "final" : "approved", job: brief(j) }); throw { stop: 1 }; }
        if (a.summary && String(j.summary || "").trim() !== String(a.summary).trim()) { end({ status: "differs", why: "summary", job: brief(j) }); throw { stop: 1 }; }
        step = "update";
        return req("POST", "/sites/" + site + "/jobs/" + a.id + "/messages", message(Wu, { text: a.text })).then(function () { step = "check"; return hasMessage(j, a.text).catch(function () { return null; })/* blad-ok: the message is already sent, an unread check stays unknown */; }).then(function (s) { end({ status: "ok", job: brief(j), seen: s }); });
      }).catch(function (e) { if (e && e.stop) return; if (Wu._built && step === "update" && rejected(e)) return end({ status: "nowzor", op: "update", built: true, code: e.code, msg: e.msg || "" }); fail(e); });
    }
    // Job Sheet do Files zlecenia przed zamknięciem (Grzegorz 27/11/2026: „wyślij formularz do Vantify i czekaj na zakończenie”):
    // PDF jako typ dokumentu, którego zlecenie wymaga (Reactive: Job Sheet), widoczność Partnership; zamyka potem bot albo „Zamknij w Vantify” bez drugiego pliku
    if (a.op === "sheet") {
      var Ws = W.attach, hs = "";
      step = "read";
      return job(a.id).then(function (j) {
        if (!j || Number(j.id) !== Number(a.id)) throw { code: "other" };
        if (j.is_final_status) { end({ status: "differs", why: "final", job: brief(j) }); throw { stop: 1 }; }
        if (a.summary && String(j.summary || "").trim() !== String(a.summary).trim()) { end({ status: "differs", why: "summary", job: brief(j) }); throw { stop: 1 }; }
        if (!a.file || !a.file.b64) { end({ status: "error", code: "nofile" }); throw { stop: 1 }; }
        var need = docTypes(j);
        if (need.length > 1) { end({ status: "differs", why: "doctype", job: brief(j) }); throw { stop: 1 }; }
        if (!Ws) Ws = built("attach");
        step = "upload";
        return upload({ b64: a.file.b64, name: a.file.name, title: a.file.title, type: a.file.type || "application/pdf" }).then(function (u) {
          hs = u.href; step = "attach";
          return req("POST", "/sites/" + site + "/jobs/" + a.id + "/files", attach(Ws, { title: a.file.title, href: u.href, date: new Date(), docType: need[0] || JOB_SHEET }));
        });
      }).then(function () {
        step = "check";
        return job(a.id).then(function (j) { return hasFile(j, a.file.title, hs).then(function (s) { end({ status: "ok", job: brief(j), href: hs, fileSeen: s }); }); });
      }).catch(function (e) { if (e && e.stop) return; if (Ws && Ws._built && step === "attach" && rejected(e)) return end({ status: "nowzor", op: "sheet", built: true, code: e.code, msg: e.msg || "" }); fail(e); });
    }
    if (a.op === "close") {
      var j0, href, d0 = new Date(a.onSite || Date.now()), d1 = new Date(a.done || Date.now()), Wc = W.commence || built("commence"), Wp = W.complete;
      step = "read";
      return job(a.id).then(function (j) {
        // bez nauczonego wzoru Complete: typ dokumentu = ten, którego zlecenie wymaga (Reactive: Job Sheet); kilka różnych = nie zgadywać, okno
        var need = docTypes(j);
        if (!Wp && need.length > 1) { end({ status: "nowzor", op: "complete", why: "doctype" }); throw { stop: 1 }; }
        var dt = Wp ? Wp._file && Wp._file._links && Wp._file._links.documentType && Wp._file._links.documentType.href : need[0] || JOB_SHEET, why = check(j, { id: a.id, summary: a.summary, docType: dt });
        j0 = j;
        if (why === "doctype") { end({ status: "nowzor", op: "complete", why: why }); throw { stop: 1 }; }
        if (why) { end({ status: "differs", why: why, job: brief(j) }); throw { stop: 1 }; }
        if (!a.sheetHref && (!a.file || !a.file.b64)) { end({ status: "error", code: "nofile" }); throw { stop: 1 }; }
        if (!Wp) Wp = built("complete", { docType: dt });
      }).then(function () {
        // Job Sheet już w Files zlecenia (op „sheet”): Complete bez drugiego pliku – jak bot (tools/bot-vantify)
        if (a.sheetHref) { href = a.sheetHref; return null; }
        step = "upload";
        return upload({ b64: a.file.b64, name: a.file.name, title: a.file.title, type: a.file.type || "application/pdf" }).then(function (u) { href = u.href; });
      }).then(function () {
        if (!j0._links.commence) return null;
        step = "commence";
        return req("POST", "/sites/" + site + "/jobs/" + a.id + "/workflow/operation/commence", commence(Wc, { date: d0 }));
      }).then(function () {
        step = "complete";
        return req("POST", "/sites/" + site + "/jobs/" + a.id + "/workflow/operation/complete", complete(Wp, { date: d1, files: a.sheetHref ? [] : [{ href: href, title: a.file.title }] }));
      }).then(function () {
        step = "verify";
        return job(a.id).then(function (j) {
          return hasFile(j, a.sheetTitle || (a.file && a.file.title), href).then(function (s) { end({ status: "ok", job: brief(j), closed: !!(j && j.is_final_status), fileSeen: s }); });
        });
      }).catch(function (e) {
        if (e && e.stop) return;
        // wzór wbudowany odrzucony przy Commence/Complete → okno Vantify (krok i kod w wyniku; Commence mogło już przejść)
        var usedBuilt = step === "commence" ? Wc._built : step === "complete" ? Wp && Wp._built : 0;
        if (usedBuilt && rejected(e)) return end({ status: "nowzor", op: step, built: true, code: e.code, msg: e.msg || "" });
        fail(e);
      });
    }
    end({ status: "error", code: "op" });
   });
  }
  var api = { op: op, wzor: wzor, built: built, fmt: fmt, docDate: docDate, create: create, priorities: priorities, jobgroups: jobgroups, path: path, commence: commence, complete: complete, attach: attach, message: message, check: check, brief: brief, errText: errText, run: run };
  if (typeof window === "undefined" && typeof module === "object" && module.exports) { module.exports = api; return; }
  g.OESTVantifyAkcje = api;

  // ---------- okno Vantify w apce (VantifyActivity): nauka wzoru z działań Grzegorza ----------
  // Tylko udane zapytania (2xx) do trzech adresów. Do telefonu idzie wzór (bez tekstów) i numer zlecenia.
  var B = g.OESTVantifyBridge, X = g.XMLHttpRequest && g.XMLHttpRequest.prototype;
  if (B && B.wzor && X && !g.__oestWzor) {
    g.__oestWzor = 1;
    var o0 = X.open, s0 = X.send;
    X.open = function (m, u) { this.__oestOp = op(m, u); this.__oestUrl = String(u); return o0.apply(this, arguments); };
    X.send = function (body) {
      var x = this, kind = x.__oestOp;
      if (kind && typeof body === "string") x.addEventListener("loadend", function () {
        if (x.status < 200 || x.status > 299) return;
        try {
          var t = wzor(kind, JSON.parse(body)), id = null;
          if (kind === "create") { try { id = JSON.parse(x.responseText).id; } catch (e) {} } // blad-ok: a body that is not JSON leaves the id null
          else id = Number((/\/jobs\/(\d+)\//.exec(x.__oestUrl) || [])[1]) || null;
          // dodanie pliku: do karty idzie też adres dodanego pliku („numer|adres”), żeby apka potwierdziła go odczytem (przegląd Codex #167)
          if (kind === "attach" && id) { var fb = JSON.parse(body), fh = fb && fb._links && fb._links.file && fb._links.file.href; id = fh ? id + "|" + fh : null; }
          B.wzor(kind, t ? JSON.stringify(t) : "", String(id || ""));
        } catch (e) {} // blad-ok: learning the template is best-effort, the request already succeeded
      });
      return s0.apply(this, arguments);
    };
  }

})(typeof window !== "undefined" ? window : this);
