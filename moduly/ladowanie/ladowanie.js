// Moduł ładowania (moduly/ladowanie) – JEDNO kółko „pracuję” w całej apce (Grzegorz 04/11/2026).
// Wygląd: standard Ionic ze szkieletu (moduly/szkielet, OESTCzesci.ladowanie): kółko ion-spinner, okienko ion-loading, w miejscu treści część Ladowanie.vue.
// Ten plik to cienki interfejs dla starego kodu – bez HTML z kodu (bramka IONIC|modul-ui).
//
//   OESTLadowanie.ring()             → '<ion-spinner …>' (napis do wstawienia w przycisk / listę starego ekranu)
//   OESTLadowanie.show("Zapisuję…")  → okienko na środku ekranu (ion-loading), hide() je chowa
//   OESTLadowanie.inline(el, "Wczytuję…") → w miejscu treści: kółko + tekst, dopóki ekran nie wstawi danych
//   OESTLadowanie.kroki("Wyślij do Vantify") → lista kroków dłuższej operacji (Grzegorz 29/11/2026: „wyskakuje tabelka… tik na zielono… sukces”):
//       k.krok("Tworzę PDF", fn) / k.start("Wysyłam…") / k.odhacz() / k.gotowe("Wysłane.") / k.blad("…") / k.zamknij() – wygląd: OESTCzesci.kroki
//       k.sprawdz(["internet", "google:gmail", "google:drive", "vantify"]) – PIERWSZE kroki każdej wysyłki (Grzegorz 29/11/2026: „przed wysyłaniem
//       sprawdzenie, czy jest połączenie z siecią, czy ma dostęp”); brak → ✗ z powodem i wyjątek (nic dalej się nie wysyła)
(function (w) {
  "use strict";
  if (w.OESTLadowanie) return;
  function L() { return w.OESTCzesci && w.OESTCzesci.ladowanie; }
  var DOPISANE = {}; // nazwa → [tekst() kroku, fn] – sprawdzenia dopisane przez kod apki (OESTLadowanie.sprawdzenie)
  w.OESTLadowanie = {
    ring: function () { var l = L(); return l ? l.ring() : ''; },
    show: function (text) { var l = L(); if (l) l.show(text); },
    hide: function () { var l = L(); if (l) l.hide(); },
    inline: function (el, text) { var l = L(); if (l && el) l.inline(el, text); },
    css: function () {},
    // kod apki dopisuje sprawdzenie dostępu, np. sprawdzenie("google:gmail", () => "Sprawdzam dostęp do Gmaila", fn) – fn rzuca błąd z powodem
    sprawdzenie: function (nazwa, tekst, fn) { DOPISANE[nazwa] = [tekst, fn]; },
    kroki: function (tytul) {
      var C = w.OESTCzesci, T = w.OESTT || function (pl) { return pl; };
      // bez szkieletu (testy Node): ta sama kolejność, bez okienka
      var k = C && C.kroki ? C.kroki(tytul) : { start: function () {}, uwaga: function () {}, ostatniProblem: function () { return ""; }, krok: function (t, fn) { return Promise.resolve().then(fn); }, odhacz: function () {}, gotowe: function () {}, blad: function () {}, zamknij: function () {}, otwarte: function () { return false; }, zakonczone: function () { return false; } };
      // sprawdzenia: internet i aplikacja Vantify tutaj; dostęp do kont (np. „google:gmail”) dopisuje kod apki przez OESTLadowanie.sprawdzenie
      var SPR = {
        internet: [T("Sprawdzam internet", "Checking the internet"), function () { if (!w.OESTNarzedzia) throw Error(T("Brak modułu narzędzi – nie można sprawdzić internetu. Nic nie zostało wysłane.", "No tools module – cannot check the internet. Nothing was sent.")); if (!w.OESTNarzedzia.online()) throw Error(T("Brak internetu – nic nie zostało wysłane. Połącz się z siecią i spróbuj jeszcze raz.", "No internet – nothing was sent. Connect and try again.")); }],
        vantify: [T("Sprawdzam aplikację Vantify", "Checking the Vantify app"), function () { var c = w.Capacitor; if (!(c && c.isNativePlatform && c.isNativePlatform())) throw Error(T("Vantify działa w aplikacji na telefonie.", "Vantify works in the phone app.")); }]
      };
      Object.keys(DOPISANE).forEach(function (n) { SPR[n] = [DOPISANE[n][0](), DOPISANE[n][1]]; });
      // o.kolejka: wysyłka przez kolejkę telefonu – bez sieci nic nie blokuje (raport czeka w kolejce i wyjdzie sam), reszta sprawdzeń pominięta
      k.sprawdz = function (lista, o) {
        if (o && o.kolejka && w.OESTNarzedzia && !w.OESTNarzedzia.online()) { k.start(SPR.internet[0]); k.uwaga(T("Brak internetu – raport poczeka w kolejce i wyjdzie sam po połączeniu.", "No internet – the report waits in the queue and goes out by itself once connected.")); return Promise.resolve(); }
        return (lista || []).reduce(function (p, co) { return p.then(function () { var s = SPR[co]; if (!s) throw Error("OESTLadowanie.kroki: " + co); return k.krok(s[0], s[1]); }); }, Promise.resolve()); // zawsze Promise (nieznane sprawdzenie = odrzucenie, nie wyjątek)
      };
      return k;
    }
  };
})(window);
