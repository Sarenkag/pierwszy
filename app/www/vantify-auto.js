// Sprawdzanie Vantify przy starcie apki i po powrocie do niej (Grzegorz 10/11/2026: „Zacznij od automatycznego updatu”).
// Najwyżej co 4 h pyta Vantify po cichu (VantifyPlugin.sync przez OESTVantifyImport.sync):
//  - lista pobrana → plan zapisuje się od razu, po cichu (Grzegorz 26/11/2026: „Od razu zapis, jedna karta”);
//    zmiany widać na karcie w Ustawienia → Vantify,
//  - wygasłe logowanie (24 h): z zapisanym loginem i hasłem okno Vantify loguje się samo (VantifyLogin); bez nich albo gdy
//    Vantify odrzuci hasło → okienko najwyżej raz na dobę,
//  - brak sieci, błąd, brak zmian → cisza.
// Ładowany na końcu głównej strony apki (po moduly/przycisk – okienka), nie na stronie inspekcji.
(function (w) {
  var EVERY = 4 * 3600e3, ASK_LOGIN = 24 * 3600e3;
  function lang() { var l = window.OESTBledy ? window.OESTBledy.lang() : document.documentElement.lang; return String(l || "pl").slice(0, 2) === "en" ? "en" : "pl"; } // język z jednego miejsca: OESTBledy (przegląd 07/12/2026, 1.17)
  function L(pl, en) { return w.OESTT(pl, en); }
  function native() { var C = w.Capacitor, P = C && C.Plugins && C.Plugins.Vantify; return !!(C && C.isNativePlatform && C.isNativePlatform() && P && P.sync); }
  function ask(o) { var P = w.OESTPrzycisk; return P && P.ask ? P.ask(o) : Promise.resolve(false); }
  function auto() {
    var V = w.OESTVantifyImport; if (!V || !native()) return;
    var st = V.state(), now = Date.now();
    if (st.at && now - st.at < EVERY && now >= st.at) return;
    return V.sync().then(function (r) {
      // znacznik dopiero po potwierdzonej synchronizacji: nieudany start nie spala okna 4 h
      if (r.status === "ok") { st.at = now; V.state(st); try { V.zapiszPlan(V.apiPreview(r)); } catch (e) {}/* blad-ok: silent by design, the next check retries in 4 h */ return; }
      if (r.status === "login") {
        var s2 = V.state(); if (s2.askedLogin && now - s2.askedLogin < ASK_LOGIN && now >= s2.askedLogin) return;
        s2.askedLogin = now; V.state(s2);
        // zapisane hasło odrzucone (zmienione w Vantify?) → Ustawienia → Vantify, wpisać nowe; bez zapisanego → okno logowania
        if (r.code === "bad") return ask({ title: "Vantify", text: L("Vantify nie przyjął zapisanego hasła. Wpisać aktualne hasło?", "Vantify did not accept the saved password. Type the current password?"), ok: L("Wpisz", "Type it"), cancel: L("Później", "Later") })
          .then(function (yes) { if (yes) V.go("haslo"); });
        return ask({ title: "Vantify", text: L("Logowanie do Vantify wygasło (trwa 24 h). Zalogować się teraz, żeby apka pobrała nowe terminy? Możesz też zapisać login i hasło w Ustawienia → Vantify – wtedy apka loguje się sama.", "Your Vantify sign-in has expired (it lasts 24 h). Sign in now so the app can get new due dates? You can also save the login and password in Settings → Vantify – then the app signs in by itself."), ok: L("Zaloguj", "Sign in"), cancel: L("Później", "Later") })
          .then(function (yes) { if (yes) V.go("login"); });
      }
    }).catch(function () {}); // blad-ok: a background check stays silent by design, the next one retries
  }
  // statusy otwartych zleceń Reactive przy otwarciu apki (start i powrót na ekran), najwyżej co 5 min, niezależnie od pełnego pobrania co 4 h;
  // bez licznika w tle (Grzegorz 26/11/2026: „każde otwarcie apki”, „5 minut”)
  var QUICK = 5 * 60e3, lastQuick = 0;
  function quick() {
    var R = w.OESTReactiveVantify, now = Date.now();
    if (!R || !R.odswiez || !native() || (now - lastQuick < QUICK && now >= lastQuick)) return;
    lastQuick = now; R.odswiez();
  }
  function onOpen() { auto(); quick(); }
  setTimeout(onOpen, 4000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") onOpen(); });
  w.OESTVantifyAuto = { check: auto };
})(window);
