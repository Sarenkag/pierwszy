// Aktualizacja apki z GitHub Releases: sprawdza najnowsze „apk-N”, pobiera OEST-N.apk i otwiera instalator Androida.
(function (w) {
  "use strict";
  var API = "https://api.github.com/repos/Sarenkag/pierwszy/releases/latest";
  var plugin = null, mine = null, latest = null, busy = false;
  function native() { return !!(w.Capacitor && w.Capacitor.isNativePlatform && w.Capacitor.isNativePlatform()); }
  function api() { if (!plugin && native()) plugin = w.Capacitor.registerPlugin ? w.Capacitor.registerPlugin("AppUpdate") : w.Capacitor.Plugins.AppUpdate; return plugin; }
  function current() {
    if (mine !== null) return Promise.resolve(mine);
    var p = api(); if (!p) return Promise.resolve(0);
    return p.info().then(function (r) { mine = +r.versionCode || 0; return mine; }).catch(function () { return 0; }); // blad-ok: version read failed, the panel shows ? and the download can still start
  }
  function fetchLatest() {
    return fetch(API, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" }).then(function (r) {
      if (!r.ok) throw Error("GitHub " + r.status); return r.json();
    }).then(function (j) {
      var n = +String(j.tag_name || "").replace(/^apk-/, "") || 0;
      var a = (j.assets || []).filter(function (x) { return /\.apk$/i.test(x.name); })[0];
      latest = a ? { n: n, url: a.browser_download_url, size: a.size } : null; return latest;
    });
  }
  // ostatni komunikat pamiętamy: przełączenie PL/EN albo powrót do Ustawień rysuje panel od nowa i nie może zgubić postępu (Grzegorz 03/11)
  // komunikat trzymany jako para [pl, en]: po zmianie języka pokazuje się od razu w nowym (bez rysowania ekranu)
  var lastStatus = ["", ""];
  // panel w Ustawieniach → Konto (moduly/szkielet/src/ekrany/Konto.vue) czyta dane() i odświeża się po zdarzeniu „oest:update-stan”
  function stan() { try { w.dispatchEvent(new CustomEvent("oest:update-stan")); } catch (e) {} } // blad-ok: best-effort event dispatch to the settings panel
  function setStatus(pl, en) { lastStatus = [pl, en == null ? pl : en]; stan(); if (busy) changed(); }
  // Nowa wersja = wpis w dzwonku ekranu głównego (home.js), nie pasek na ekranie (Grzegorz 20/11/2026: duży pasek zasłaniał kafelki,
  // nie dało się go zamknąć i wyglądał jak wymuszona aktualizacja). „Później” chowa wpis do następnej wersji; Ustawienia → Konto zawsze pozwalają zainstalować.
  var LATER = "oest.update.later", avail = false, failed = false; // failed: ostatnie pobieranie przerwane – wpis pokazuje błąd, nie „dotknij, żeby pobrać”
  function later() { try { return +w.localStorage.getItem(LATER) || 0; } catch (e) { return 0; } }
  function changed() { try { w.dispatchEvent(new CustomEvent("oest:update")); } catch (e) {} } // blad-ok: best-effort event dispatch to the bell
  function offer(show) { avail = !!show; changed(); }
  // stan dla dzwonka: null = nic do pokazania; w trakcie pobierania wpis jest zawsze (z postępem), nawet po „Później”
  function note() {
    if (!latest || !(busy || avail)) return null;
    if (!busy && later() >= latest.n) return null;
    var s = busy || failed ? lastStatus : ["Wersja " + latest.n + " – dotknij, żeby pobrać", "Version " + latest.n + " – tap to download"];
    return { n: latest.n, busy: busy, failed: failed, pl: s[0], en: s[1] };
  }
  function postpone() { if (!latest) return; try { w.localStorage.setItem(LATER, String(latest.n)); } catch (e) {}/* blad-ok: the later stamp is optional, the entry shows again without it */ changed(); }
  function check(manual) {
    if (!native()) { if (manual) setStatus("Aktualizacja działa w aplikacji Android.", "Updates work in the Android app."); return Promise.resolve(); }
    if (manual) setStatus("Sprawdzam…", "Checking…");
    return Promise.all([current(), fetchLatest()]).then(function (r) {
      var have = r[0], l = r[1];
      if (!l) { if (manual) setStatus("Nie znalazłem pliku APK w najnowszym wydaniu.", "No APK file in the latest release."); return; }
      if (l.n > have) { offer(true); if (manual) { setStatus("Jest nowa wersja " + l.n + " (masz " + have + ").", "New version " + l.n + " available (you have " + have + ")."); showInstallBtn(); install(); } }
      else { offer(false); if (manual) setStatus("Masz najnowszą wersję (" + have + ").", "You have the latest version (" + have + ")."); }
    }).catch(function (e) { /* błąd z każdego sprawdzenia, nie tylko ręcznego (wcześniej „if (manual) var em” zostawiało „Nie udało się sprawdzić: undefined”, 22/11/2026) */ var em = w.OESTBledy ? w.OESTBledy.text(e) : (e && e.message || e); setStatus("Nie udało się sprawdzić: " + em, "Check failed: " + (w.OESTBledy ? w.OESTBledy.text(e, "en") : em)); });
  }
  function ask(t) { return w.OESTPytaj(t, { ok: w.OESTT("Pobierz", "Download") }); } // okienko apki zamiast systemowego
  async function install() {
    // „busy” zdejmuje dopiero rozstrzygnięcie wtyczki, więc wolne pobieranie dużego pliku na danych nie może dostać drugiego restartu po 3 min:
    // wtedy dwie instalacje szły równolegle i obie pisały stan (audyt 15/12/2026)
    if (busy) { setStatus("Pobieranie już trwa – postęp widać w dzwonku na ekranie głównym.", "Download already running – progress is in the bell on the home screen."); return; }
    if (!latest) return; var p = api(); if (!p) return;
    if (!(await ask(w.OESTT("Pobrać i zainstalować wersję ", "Download and install version ") + latest.n + " (" + Math.round((latest.size || 0) / 1048576) + " MB)?"))) { postpone(); return; }
    busy = true; failed = false; setStatus("Pobieram wersję " + latest.n + "…", "Downloading version " + latest.n + "…");
    changed();
    // procenty na pasku i w Ustawieniach (58 MB na danych mobilnych trwa – bez postępu wyglądało na zawieszone)
    var sub = null, mb = Math.round((latest.size || 0) / 1048576);
    try { sub = p.addListener && p.addListener("progress", function (ev) {
      var got = ev && ev.percent >= 0 ? ev.percent + "%" : Math.round((ev && ev.done || 0) / 1048576) + " MB";
      setStatus("Pobieram wersję " + latest.n + " – " + got + (ev && ev.percent >= 0 ? " z " + mb + " MB" : ""), "Downloading version " + latest.n + " – " + got + (ev && ev.percent >= 0 ? " of " + mb + " MB" : ""));
    }); } catch (er) { sub = null; }
    function unsub() { try { if (sub && sub.then) sub.then(function (h) { h.remove(); }); else if (sub && sub.remove) sub.remove(); } catch (er) {} } // blad-ok: best-effort progress listener cleanup
    p.install({ url: latest.url, name: "OEST-" + latest.n + ".apk" }).then(function () {
      unsub(); setStatus("Instaluję wersję " + latest.n + "… Apka sama się zamknie – otwórz ją ponownie.", "Installing version " + latest.n + "… The app will close itself – open it again."); offer(false);
    }).catch(function (e) {
      unsub(); failed = true;
      var m = e && e.message || String(e), perm = /PERMISSION/.test(m);
      var why = m.replace(/^Pobieranie nie powiodło się: /, ""); // i18n-ok: tekst z wtyczki Androida
      if (perm) setStatus("Zezwól OEST na instalowanie aplikacji (otworzyłem ustawienia), wróć i dotknij jeszcze raz.", "Allow OEST to install apps (settings are open), come back and tap again.");
      else setStatus("Nie udało się pobrać (" + why + "). Dotknij, żeby spróbować jeszcze raz.", "Download failed (" + why + "). Tap to try again.");
    }).then(function () { busy = false; changed(); });
  }
  // w Ustawieniach: osobny przycisk „Pobierz i zainstaluj”, żeby po anulowaniu/błędzie dało się ponowić bez szukania paska
  var pokazInstaluj = false, mojaTekst = "…";
  function showInstallBtn() { pokazInstaluj = true; stan(); }
  // dane panelu „Aktualizacja aplikacji”: wersja w telefonie, numer do zainstalowania (albo null) i ostatni komunikat w bieżącym języku
  function dane() {
    return { wersja: mojaTekst, nowa: latest && (pokazInstaluj || (mine !== null && latest.n > mine)) ? latest.n : null, status: w.OESTT(lastStatus[0], lastStatus[1]) };
  }
  current().then(function (v) { mojaTekst = String(v || "?"); stan(); });
  // ciche sprawdzenie przy otwarciu apki: start i każdy powrót na ekran (z tła, po odblokowaniu), najwyżej co 5 min; bez licznika w tle
  // (Grzegorz 26/11/2026: „każde otwarcie apki”, „5 minut”, „jak jest otwarta i w niej pracuję, to co 5 minut nie sprawdza”); nowsza wersja = wpis w dzwonku
  var EVERY = 5 * 60e3, lastAuto = 0;
  function onOpen() { var now = Date.now(); if (now - lastAuto < EVERY && now >= lastAuto) return; lastAuto = now; check(false); }
  if (native()) {
    setTimeout(onOpen, 4000);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") onOpen(); });
  }
  w.OESTUpdate = { check: check, install: install, dane: dane, note: note, postpone: postpone };
})(window);
