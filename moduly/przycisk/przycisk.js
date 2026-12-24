// Moduł przycisku akcji (moduly/przycisk) – jedno zachowanie wszędzie (Grzegorz 02/11/2026):
// ask / confirm / alert / leave. Lista kroków dłuższej pracy: moduly/ladowanie (OESTLadowanie.kroki, 29/11/2026).
// Wygląd przycisków zostaje z ekranu.
(function (w) {
  "use strict";
  // Każdy przycisk i kafelek w apce przy naciśnięciu ciutkę się zmniejsza (Grzegorz 02/11/2026).
  // :where() = zerowa waga: element, który sam używa transform (np. przesunięcie), zostaje jak był.
  (function press() {
    if (document.getElementById("oest-nacisk-css")) return;
    // kafelki (.tile) mają własną rolę ruchu w moduly/kafelek – tu tylko przyciski
    var sel = "button:not(.tile),.btn,.pbtn,.go,[role=button],input[type=button],input[type=submit]";
    // Cały selektor (z :active) w :where(), żeby własny transform ekranu (np. .pt-marker translate) zawsze wygrywał.
    var act = sel.split(",").map(function (x) { return x + ":active:not(:disabled)"; }).join(",");
    var s = document.createElement("style"); s.id = "oest-nacisk-css";
    // czas, easing i efekt naciśnięcia z tabeli ruchu (moduly/wyglad/wyglad.css, rola „przycisk”); w nawiasie wartości zapasowe
    s.textContent = ":where(" + sel + "){transition:transform var(--ruch-przycisk-czas,.16s) var(--ruch-przycisk-easing,cubic-bezier(.2,.8,.2,1));-webkit-tap-highlight-color:transparent;backface-visibility:hidden}" +
      ":where(" + act + "){transform:var(--ruch-przycisk-nacisk,scale(.97))}" +
      ":root[data-settings-motion=reduce] :where(" + act + "){transform:none}";
    (document.head || document.documentElement).insertBefore(s, (document.head || document.documentElement).firstChild);
  })();
  // Małe okno z pytaniem – JEDNO okienko „Na pewno?” w całej apce (zamiast systemowego confirm/alert, Grzegorz 04/11/2026).
  // Rośnie z miejsca stuknięcia i zamyka się pomniejszeniem (moduly/wyglad); Wstecz telefonu i stuknięcie obok = Anuluj.
  //   ask({ title, text, ok: "Usuń", cancel: "Anuluj", danger: true }) → Promise<true|false>
  //   ask({ title, text, alert: true }) → tylko „OK” (komunikat)
  function ask(o) {
    o = o || {};
    // JEDNO okienko w apce (Grzegorz 25/11/2026): pytanie i komunikat z tekstem rysuje szkielet Ionic (OESTOkna.pytaj, ion-alert).
    if (!w.OESTOkna || !w.OESTOkna.pytaj) return Promise.resolve(false);
    return w.OESTOkna.pytaj({ tytul: o.title || "", tresc: o.text || "", tylkoOk: !!o.alert, niebezpieczne: !!o.danger,
      ok: o.ok || (o.alert ? "OK" : w.OESTT("Połącz ponownie", "Reconnect")), anuluj: o.cancel || w.OESTT("Anuluj", "Cancel") });
  }
  // zamiast w.confirm(tekst): await OESTPytaj(tekst) albo OESTPrzycisk.confirm(tekst, { ok: "Usuń", danger: true }) → Promise<true|false>
  // pytanie o usunięcie/wyczyszczenie samo dostaje czerwony przycisk „Usuń”
  function confirmAsk(text, o) {
    o = o || {}; var del = /^(Usunąć|Wyczyścić|Zastąpić|Delete|Remove|Clear|Replace)/i.test(String(text || "").trim());
    return ask({ title: o.title || "", text: text, ok: o.ok || (del ? (/^(Zastąpić|Replace)/i.test(text) ? w.OESTT("Zastąp", "Replace") : w.OESTT("Usuń", "Delete")) : w.OESTT("Tak", "Yes")), cancel: o.cancel || w.OESTT("Anuluj", "Cancel"), danger: o.danger != null ? o.danger : del });
  }
  // „Niezapisane zmiany – opuścić ekran?” dla ekranów, które pytają w chwili wyjścia (synchronicznie):
  //   canLeave(){ return !dirty || OESTPrzycisk.leave(tekst, () => { dirty = false; }); }  → od razu false,
  //   a po „Opuść” ekran sam powtarza wyjście (to samo stuknięcie albo Wstecz telefonu).
  var leaving = false;
  function leave(text, onYes) {
    if (leaving) return false; leaving = true;
    var ev = w.event, el = ev && ev.type === "click" && ev.target && ev.target.closest ? ev.target.closest("button,a,[role=button],[data-route],[data-nav]") : null;
    setTimeout(function () {
      ask({ title: w.OESTT("Niezapisane zmiany", "Unsaved changes"), text: text, ok: w.OESTT("Opuść", "Leave"), cancel: w.OESTT("Zostań", "Stay"), danger: true }).then(function (yes) {
        leaving = false; if (!yes) return;
        try { if (onYes) onYes(); } catch (e) {} // blad-ok: a failing onYes must not block the navigation
        setTimeout(function () { if (el && el.isConnected) el.click(); else if (w.OESTEkrany) w.OESTEkrany.ponow(); }, 30); // Wstecz telefonu: szkielet kończy wyjście w górę
      });
    }, 0);
    return false;
  }
  function alertAsk(text, o) { o = o || {}; return ask({ title: o.title || "", text: text, alert: true }); }

  w.OESTPrzycisk = { ask: ask, confirm: confirmAsk, alert: alertAsk, leave: leave };
  w.OESTPytaj = confirmAsk; // krótka nazwa dla ekranów
})(window);
