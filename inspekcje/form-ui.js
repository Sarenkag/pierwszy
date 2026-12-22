// Ekran inspekcji wg makiety Grzegorza (31/10/2026; 25.11.2026: nazwa w górnym pasku ramy, ⋮ pod nim), Imię☐ Data☐, ile do końca + licznik,
// Galeria / Zdjęcie / Notatka na górze, checklista kropkami, rzadkie rzeczy w menu ⋮.
// Zachowanie widoku Vue; logika formularza i raportu zostaje w i-*.js.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var form = $("v-form"); if (!form) return;
  // tytuł formularza jest w górnym pasku ramy (i-ekrany.js: OESTRama.ustaw); ⋮ i jego menu – w rzędzie ekranu pod paskiem (czesci/AkcjeEkranu.vue)

  // ---- menu ⋮ (małe menu w rogu, bez przechodzenia na inny ekran) ----
  var kb = form.querySelector("[data-ui~=kebab]");
  var menu = form.querySelector("[data-ui~=kmenu]");
  function pokazMenu(v) { menu.hidden = !v; kb.setAttribute("aria-expanded", String(!!v)); } // stan ⋮ dla czytnika ekranu (przegląd 07/12/2026, 3.11)
  pokazMenu(false);
  if (window.OESTBledy) OESTBledy.applyDom(menu);
  kb.addEventListener("click", function () { pokazMenu(menu.hidden); });
  document.addEventListener("click", function (e) { if (!menu.hidden && !e.target.closest("[data-ui~=kmenu],[data-ui~=kebab]")) pokazMenu(false); });
  menu.addEventListener("click", function (e) {
    var b = e.target.closest("[data-k]"); if (!b) return;
    var k = b.getAttribute("data-k"); pokazMenu(false);
    if (k === "def") $("allOk").click();
    if (k === "prev") $("toPreview").click();
    if (k === "clear" && window.OEST_clearInspection) window.OEST_clearInspection();
    if (k === "more") { ovp.dataset.expanded = "true"; ovp.hidden = false; ovp.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });

  // ---- nagłówek: Imię ☐  Data ☐ [data] | ile do końca, licznik; przycisk daty = PoleDaty (id „dzien-przycisk”) ----
  var head = form.querySelector("[data-ui~=ihead]");
  if (window.OESTBledy) OESTBledy.applyDom(head);
  var dz = $("dzien"), pd = $("podpis");
  $("nameOn").addEventListener("change", function () {
    if (!this.checked) { pd.dataset.v = pd.value; pd.value = ""; } else { pd.value = pd.dataset.v || pd.value; }
    syncHead();
  });
  $("dateOn").addEventListener("change", function () { dz.disabled = !this.checked; $("dzien-przycisk").disabled = !this.checked; });

  // ---- zdjęcia na górę: Galeria · Zdjęcie · Notatka ----
  var note = form.querySelector("[data-form-note]");
  if (window.OESTBledy) OESTBledy.applyDom(note);
  var kp = $("komentarz").closest("[data-ui~=panel]");
  note.addEventListener("click", function () { kp.dataset.expanded = "true"; kp.hidden = false; $("komentarz").setFocus(); });
  // zielona ramka kafelka Notatka, gdy notatka nie jest pusta (Grzegorz 25.11.2026)
  function notatkaOk() { if ($("komentarz").value.trim()) note.dataset.ok = ""; else delete note.dataset.ok; }
  $("komentarz").addEventListener("ionInput", notatkaOk);
  // podgląd zdjęć formularza z okienka kafelka Formularz (czesci/DodajZdjecie.vue, Grzegorz 25.11.2026)
  var shp = $("sheetBox");
  form.addEventListener("oest:podglad-formularza", function () { shp.dataset.expanded = "true"; shp.hidden = false; shp.scrollIntoView({ behavior: "smooth", block: "center" }); });

  // ---- Overall/Quote: liczone samo z odpowiedzi, ręcznie z menu ⋮ ----
  var ovp = $("ov").closest("[data-ui~=panel]");

  // ---- checklista: zwijana sekcja, licznik ----
  var ckp = $("ck").closest("[data-ui~=panel]");
  // zwijanie przez klasę .isec.shut (form-ui.css): chevron ⌃/⌄ i ukrycie listy w jednym miejscu
  var ckt = $("ckTitle");
  function ckPrzelacz() { ckp.classList.toggle("shut"); ckt.setAttribute("aria-expanded", String(!ckp.classList.contains("shut"))); }
  ckt.setAttribute("aria-expanded", String(!ckp.classList.contains("shut")));
  ckt.addEventListener("click", ckPrzelacz);
  ckt.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ckPrzelacz(); } });

  function syncHead() {
    // licznik OK i termin są w klocku inspekcji (renderKlocek, tytul-etap.js) – tu tylko Imię
    $("nameTx").textContent = $("nameOn").checked ? (pd.value || window.OESTT("Imię", "Name")) : window.OESTT("Imię", "Name");
  }
  new MutationObserver(syncHead).observe($("ck"), { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state"] });

  // szkic wczytany (index.html → restoreDraft): Name/Date, notatka i licznik według zapisu
  form.addEventListener("oest:restored", function () {
    dz.disabled = !$("dateOn").checked; $("dzien-przycisk").disabled = dz.disabled;
    if (!$("nameOn").checked) { pd.dataset.v = pd.value; pd.value = ""; }
    kp.hidden = !$("komentarz").value.trim(); kp.dataset.expanded = String(!kp.hidden); notatkaOk();
    setTimeout(syncHead, 0);
  });

  // przy każdym otwarciu formularza: znaczniki od nowa, notatka zwinięta (chyba że coś w niej jest)
  new MutationObserver(function () {
    if (form.hidden) return;
    $("nameOn").checked = true; $("dateOn").checked = true; dz.disabled = false; $("dzien-przycisk").disabled = false; $("updOn").checked = false;
    kp.hidden = !$("komentarz").value.trim(); kp.dataset.expanded = String(!kp.hidden); notatkaOk(); ovp.hidden = true; ovp.dataset.expanded = "false"; pokazMenu(false); shp.hidden = true; shp.dataset.expanded = "false";
    setTimeout(syncHead, 0);
  }).observe(form, { attributes: true, attributeFilter: ["hidden"] });
})();
