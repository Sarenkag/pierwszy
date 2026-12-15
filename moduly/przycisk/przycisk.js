// Moduł przycisku akcji (moduly/przycisk) – jedno zachowanie wszędzie (Grzegorz 02/11/2026):
// ask / confirm / alert / leave. Lista kroków dłuższej pracy: moduly/ladowanie (OESTLadowanie.kroki, 29/11/2026).
// Wygląd przycisków zostaje z ekranu.
(function (w) {
  "use strict";
  // okienko pytania (ask / confirm / alert)
  var CSS = ".oest-ask{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".oest-ask>div{width:100%;max-width:360px;border-radius:18px;padding:18px;background:#161a34;color:#fff;border:1px solid rgba(255,255,255,.12);box-shadow:0 16px 40px rgba(0,0,0,.5);font:15px/1.4 var(--font-body,system-ui),sans-serif;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}" +
    ".oest-ask b{display:block;font-size:17px;font-weight:650;margin-bottom:6px}.oest-ask p{margin:0 0 14px;color:#c3c9e8}" +
    ".oest-ask .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.oest-ask button{min-height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:#222746;color:#fff;font:600 15px var(--font-body,system-ui)}" +
    ".oest-ask button.ok{border:0;background:linear-gradient(90deg,#5b7cff,#a35bff)}" +
    ".oest-ask-body{max-height:62vh;overflow:auto;margin:0 0 14px}" +
    ".oest-ask .row.one{grid-template-columns:1fr}.oest-ask button.ok.danger{background:linear-gradient(90deg,#ff5d6c,#e0405a)}";
  function css() {
    if (document.getElementById("oest-przycisk-css")) return;
    var s = document.createElement("style"); s.id = "oest-przycisk-css"; s.textContent = CSS; document.head.appendChild(s);
  }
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
  var esc = w.OESTNarzedzia.esc; // moduly/narzedzia (audyt nr 53)
  // Małe okno z pytaniem – JEDNO okienko „Na pewno?” w całej apce (zamiast systemowego confirm/alert, Grzegorz 04/11/2026).
  // Rośnie z miejsca stuknięcia i zamyka się pomniejszeniem (moduly/wyglad); Wstecz telefonu i stuknięcie obok = Anuluj.
  //   ask({ title, text, ok: "Usuń", cancel: "Anuluj", danger: true }) → Promise<true|false>
  //   ask({ title, text, alert: true }) → tylko „OK” (komunikat)
  //   ask({ title, node: element, ok: "Zapisz" }) → okienko z własną treścią (element zostaje do odczytu po zamknięciu)
  //   ask({ title, node, bare: true, cls: "ki-info" }) → samo okienko bez przycisków (np. informacje o inspekcji, 07/11/2026):
  //        stuknięcie gdziekolwiek (także w okienko) albo Wstecz zamyka; cls = dodatkowa klasa do własnego wyglądu treści
  function ask(o) {
    o = o || {};
    // JEDNO okienko w apce (Grzegorz 25/11/2026): pytanie i komunikat z tekstem rysuje szkielet Ionic (OESTOkna.pytaj, ion-alert).
    // Własne okienko poniżej zostaje tylko dla okienek z własną treścią (node), do czasu przeniesienia ich na OESTOkna.okno.
    if (!o.node && w.OESTOkna && w.OESTOkna.pytaj) return w.OESTOkna.pytaj({ tytul: o.title || "", tresc: o.text || "", tylkoOk: !!o.alert, niebezpieczne: !!o.danger,
      ok: o.ok || (o.alert ? "OK" : w.OESTT("Połącz ponownie", "Reconnect")), anuluj: o.cancel || w.OESTT("Anuluj", "Cancel") });
    css();
    return new Promise(function (done) {
      var box = document.createElement("div"); box.className = "oest-ask" + (o.cls ? " " + o.cls : ""); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
      var okTxt = o.ok || (o.alert ? "OK" : w.OESTT("Połącz ponownie", "Reconnect"));
      box.innerHTML = "<div>" + (o.title ? "<b>" + esc(o.title) + "</b>" : "") + (o.text ? "<p>" + esc(o.text).replace(/\n/g, "<br>") + "</p>" : "") + (o.node ? '<div class="oest-ask-body"' + (o.bare ? ' style="margin:0"' : "") + "></div>" : "") + (o.bare ? "</div>" : '<div class="row' + (o.alert ? " one" : "") + '">' +
        (o.alert ? "" : '<button type="button" data-a="no">' + esc(o.cancel || w.OESTT("Anuluj", "Cancel")) + "</button>") +
        '<button type="button" class="ok' + (o.danger ? " danger" : "") + '" data-a="ok">' + esc(okTxt) + "</button></div></div>");
      if (o.node) box.querySelector(".oest-ask-body").appendChild(o.node); // własna treść okienka (np. tick boxy ustawień wysyłki)
      var res = !!(o.alert || o.bare), over = false, zw = null; // stos okienek apki (moduly/szkielet: OESTOkna)
      function finish() { if (over) return; over = true; document.removeEventListener("keydown", key, true); if (zw) zw(); box.remove(); done(res); }
      function closeVia(v) { res = v; finish(); }
      function key(e) { if (e.key === "Escape") { e.preventDefault(); closeVia(!!o.alert); } }
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-a]");
        if (b) { closeVia(b.getAttribute("data-a") === "ok"); return; }
        if (o.bare || !e.target.closest(".oest-ask>div")) closeVia(!!(o.alert || o.bare)); // stuknięcie obok okienka (bez przycisków: gdziekolwiek)
      });
      document.addEventListener("keydown", key, true);
      // Wstecz telefonu zamyka okienko (jak każde okno na wierzchu)
      if (w.OESTOkna) zw = w.OESTOkna.open(finish);
      document.body.appendChild(box);
      var f = box.querySelector(".ok"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} // blad-ok: focus is best-effort, the dialog still works
    });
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
