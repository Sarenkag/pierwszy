// Wspólne części rysowane przez szkielet (Ionic + Vue) dla wspólnych modułów: moduly/aparat, moduly/notatki, moduly/ladowanie, moduly/odczyt.
// Moduł trzyma logikę i dane, szkielet tylko pokazuje (Grzegorz 23/11/2026: „framework jest, kolejny ekran to dołożenie przycisku”).
// Wzór łączenia: moduł daje „kontroler” – zwykły obiekt { dane() → zwykły obiekt, na(fn) → wyłącz, akcja(nazwa, …) } – a część Vue
// (src/czesci/*.vue) pokazuje dane() i woła akcja(). Nic tu nie liczy i nie zapisuje.
//
//   OESTCzesci.pokaz(nazwa, kontroler, { pelny })   okno na cały ekran (ion-modal) z częścią; Wstecz / zmiana ekranu = kontroler.zamknij()
//   OESTCzesci.montuj(el, nazwa, wlasciwosci)        część Vue w miejscu starego kodu (np. pasek notatek w ekranie jeszcze bez Vue) → odmontuj()
//   OESTCzesci.plotno(w, h)                          niewidoczne płótno do obróbki zdjęcia w pamięci (aparat, odczyt)
//   OESTCzesci.ladowanie.show(tekst) / .hide() / .inline(el, tekst) / .ring()   kółko „pracuję” (ion-loading / ion-spinner)
//   OESTCzesci.okno(nazwa, kontroler, o)             OESTOkna.okno z częścią i kontrolerem (lista notatek, propozycja, odczyt)
//   OESTCzesci.sluchacze(dane)                       { na, emit } dla kontrolera modułu (emit = powiadom część Vue o nowych danych)
//   OESTCzesci.kroki(tytul)                          okienko z listą kroków dłuższej operacji (kółko → ✓ / Done / ✗) → { start(t, cytat), krok(t, fn, cytat), gotowe, blad, zamknij }
import { createApp, h, markRaw } from 'vue';
import { modalController, loadingController, IonSpinner } from '@ionic/vue';
import { uzyjIonic } from './ionic.js';
import Aparat from './czesci/Aparat.vue';
import EdytorZdjec from './czesci/EdytorZdjec.vue';
import Notatki from './czesci/Notatki.vue';
import NotatkiOkno from './czesci/NotatkiOkno.vue';
import NotatkiPropozycja from './czesci/NotatkiPropozycja.vue';
import NotatkaNowa from './czesci/NotatkaNowa.vue';
import Nagrywanie from './czesci/Nagrywanie.vue';
import Ladowanie from './czesci/Ladowanie.vue';
import OdczytArkusz from './czesci/OdczytArkusz.vue';
import OdczytKartki from './czesci/OdczytKartki.vue'; // tydzień z kartki do poprawy przed „Zatwierdź” (Water Feature, 04/12/2026)
import KolejkaInsp from './czesci/KolejkaInsp.vue';
import RozmiarZdjec from './czesci/RozmiarZdjec.vue';
import PodgladUpdate from './czesci/PodgladUpdate.vue'; // podgląd przed wysłaniem do Vantify (Reactive, 26/11/2026)
import WynikVantify from './czesci/WynikVantify.vue'; // wynik zakładania w Vantify w wierszach (Reactive, 27/11/2026)
import FormularzVantify from './czesci/FormularzVantify.vue'; // formularz zakładania zlecenia w Vantify (Reactive, 22/12/2026)
import Kroki from './czesci/Kroki.vue'; // lista kroków dłuższej operacji (Grzegorz 29/11/2026)
import { WIDOKI_INSPEKCJI } from './ekrany/index.js';

const CZESCI = { Aparat, EdytorZdjec, Notatki, NotatkiOkno, NotatkiPropozycja, NotatkaNowa, Nagrywanie, Ladowanie, OdczytArkusz, OdczytKartki, KolejkaInsp, RozmiarZdjec, PodgladUpdate, WynikVantify, FormularzVantify, Kroki };
void IonSpinner; // <ion-spinner> zdefiniowany także dla napisów starego kodu (OESTLadowanie.ring())

export function zainstaluj(w, OESTOkna, T) {
  const d = w.document;
  function czesc(n) { const k = CZESCI[n] || WIDOKI_INSPEKCJI[n]; if (!k) throw Error('OESTCzesci: ' + n); return markRaw(k); }

  // okno na cały ekran z częścią; kończy je kontroler (dane().koniec) albo Wstecz / zmiana ekranu (wtedy kontroler.zamknij())
  async function pokaz(nazwa, kontroler, o) {
    o = o || {};
    const m = await modalController.create({ component: czesc(nazwa), componentProps: { kontroler, T }, backdropDismiss: false, htmlAttributes: { 'data-oest-czesc': nazwa } });
    let zwolnij = null, po = false;
    const koniec = () => { if (po) return; po = true; if (zwolnij) { zwolnij(); zwolnij = null; } };
    zwolnij = OESTOkna.open(() => { if (kontroler.zajety && kontroler.zajety()) return; m.dismiss(undefined, 'cancel'); }); // okienko zajęte (np. podgląd przy edycji) odmawia
    const wylacz = kontroler.na ? kontroler.na(dn => { if (dn && dn.koniec) { koniec(); m.dismiss(undefined, 'koniec'); } }) : null;
    m.onDidDismiss().then(r => { koniec(); if (wylacz) wylacz(); if (r.role !== 'koniec' && kontroler.zamknij) kontroler.zamknij(); });
    if (kontroler.dane && kontroler.dane().koniec) { koniec(); return m; } // kontroler skończył, zanim okno się pokazało
    await m.present();
    if (kontroler.dopasuj) kontroler.dopasuj();
    return m;
  }

  // OESTOkna.okno z częścią i kontrolerem: { tytul, ok, anuluj, … } → Promise<{ ok }>; po zamknięciu kontroler.zamknij()
  async function okno(nazwa, kontroler, o) {
    const r = await OESTOkna.okno({ wyglad: nazwa, ...(o || {}), komponent: czesc(nazwa), wlasciwosci: { kontroler } });
    if (kontroler.zamknij) kontroler.zamknij(r);
    return r;
  }

  // część Vue wewnątrz elementu starego kodu
  function montuj(el, nazwa, wl) {
    if (!el) return null;
    if (el.__oestCzesc) { try { el.__oestCzesc.unmount(); } catch (e) {} /* blad-ok: best-effort unmount, the element gets the new part anyway */ el.__oestCzesc = null; }
    const app = createApp({ render: () => h(czesc(nazwa), { ...(wl || {}), T }) });
    uzyjIonic(app);
    app.mount(el); el.__oestCzesc = app;
    return { odmontuj() { try { app.unmount(); } catch (e) {} /* blad-ok: best-effort unmount, the element is already given up */ if (el.__oestCzesc === app) el.__oestCzesc = null; } };
  }

  function plotno(wd, ht) { const c = d.createElement('canvas'); c.width = Math.max(1, Math.round(wd || 1)); c.height = Math.max(1, Math.round(ht || 1)); return c; }

  // ---------- kółko „pracuję” (jedno w całej apce, Grzegorz 04/11/2026) ----------
  let ladowanie = null, tekstLad = '', czekaLad = null, ukryj = false;
  const ladowanieApi = {
    ring() { return '<ion-spinner name="crescent" aria-hidden="true"></ion-spinner>'; },
    show(t) {
      if (krokiOtwarte) return; // okienko kroków już mówi, co trwa (jedno „pracuję” na raz)
      tekstLad = t || T('Pracuję…', 'Working…'); ukryj = false;
      if (ladowanie) { ladowanie.message = tekstLad; return; }
      if (czekaLad) return;
      // jak na main: kółko nad tekstem, bez przyciemnienia i bez blokowania stuknięć (pointer-events w szkielet.css), bez łapania fokusu
      czekaLad = loadingController.create({ message: tekstLad, spinner: 'crescent', showBackdrop: false, cssClass: 'ion-disable-focus-trap', htmlAttributes: { 'data-oest-ladowanie': '' } }).then(async l => {
        ladowanie = l; l.message = tekstLad; await l.present(); czekaLad = null;
        if (ukryj) ladowanieApi.hide();
      });
    },
    hide() {
      ukryj = true;
      if (ladowanie && !czekaLad) { const l = ladowanie; ladowanie = null; l.dismiss(); }
    },
    inline(el, t) { montuj(el, 'Ladowanie', { tekst: t || '' }); },
    css() {}
  };

  // słuchacze kontrolera: { na(fn) → wyłącz, emit() } – emit podaje słuchaczom świeże dane() (jedno miejsce dla wszystkich modułów)
  function sluchacze(dane) {
    let subs = [];
    return {
      na(fn) { subs.push(fn); return () => { subs = subs.filter(f => f !== fn); }; },
      emit() { const x = dane(); subs.slice().forEach(f => { try { f(x); } catch (e) { console.error(e); } }); }
    };
  }
  // ---------- lista kroków dłuższej operacji (Grzegorz 29/11/2026) – JEDNA dla całej apki ----------
  // const k = OESTCzesci.kroki(tytuł);  await k.krok('Tworzę PDF', async () => …);  k.start('Wysyłam…');  k.gotowe('Wysłane.')  / k.blad('Brak internetu.')
  // Okienko otwiera się dopiero przy pierwszym kroku (pytania i podgląd przed pracą nie są przykryte; anulowanie przed pracą = brak okienka).
  // krok(): kółko → ✓; wyjątek → ✗ z powodem przy tym kroku i ten sam wyjątek dalej (wołający przerywa). start(): nowy krok bez funkcji
  // (poprzedni dostaje ✓). zamknij(): okienko znika (np. anulowane w połowie). Na końcu okienko zostaje, jedno stuknięcie w ekran je zamyka; Wstecz zamyka zawsze, praca idzie dalej w tle.
  // Pytanie w trakcie pracy (np. „Dosłać brakujące?”) chowa okienko kroków na swój czas (OESTOkna.okno ustepuje) – nigdy dwa okienka naraz.
  let krokiOtwarte = 0; // okienko kroków na ekranie → kółko „pracuję” (ladowanie.show) się nie pokazuje, kroki mówią to samo
  function kroki(tytul) {
    const stan = { kroki: [], koniec: null, zamknij: false };
    const s = sluchacze(() => stan);
    let otwarte = false, problem = '';
    const otworz = () => { if (otwarte) return; otwarte = true; krokiOtwarte++; okno('Kroki', { dane: () => stan, na: s.na }, { tytul, anuluj: false, ustepuje: true }).catch(() => {}).finally(() => { krokiOtwarte--; }); }; // blad-ok: the steps window is only a progress display, the work goes on
    const biezacy = () => stan.kroki.find(k => k.stan === 'trwa');
    const opisBledu = e => { const m = String((e && e.message) || e || '').trim(); return /^[A-Z][A-Z0-9_]{3,}$/.test(m) && w.OESTBledy ? w.OESTBledy.text(e) : m || T('Nie udało się.', 'It did not work.'); }; // kod błędu (np. GOOGLE_SETUP) → zdanie z moduly/bledy
    const api = {
      // cytat (opcjonalnie): druga linia kroku, np. treść wysyłanej notatki (Grzegorz 05/12/2026)
      start(t, cytat) { const b = biezacy(); if (b) b.stan = 'ok'; const k = { tekst: String(t).replace(/…$/, ''), stan: 'trwa', opis: '', cytat: String(cytat || '').replace(/\s+/g, ' ').trim() }; stan.kroki.push(k); otworz(); s.emit(); return k; },
      async krok(t, fn, cytat) {
        const k = api.start(t, cytat);
        try { const v = await fn(); k.stan = 'ok'; s.emit(); return v; }
        catch (e) { k.stan = 'blad'; k.opis = opisBledu(e); s.emit(); throw e; }
      },
      otwarte: () => otwarte,
      zakonczone: () => !!stan.koniec,
      // problem w trakcie (np. „nie udało się pobrać priorytetów – zostaje ostatni”): bieżący krok ✗ z opisem, praca idzie dalej; ostatniProblem() go zwraca
      uwaga(t) { let b = biezacy(); if (!b) { b = { tekst: opisBledu(t), stan: 'blad', opis: '', zUwagi: true }; stan.kroki.push(b); } else { b.stan = 'blad'; b.opis = opisBledu(t); } problem = opisBledu(t); otworz(); s.emit(); },
      ostatniProblem: () => problem,
      odhacz() { const b = biezacy(); if (b) { b.stan = 'ok'; s.emit(); } }, // bieżący krok zrobiony, następny jeszcze nie ruszył (np. pytanie)
      // udana operacja: ostatni zrobiony krok dostaje „Done” zamiast ✓ (Grzegorz 05/12/2026: ptaszek, na końcu Done)
      gotowe(t) { const b = biezacy(); if (b) b.stan = 'ok'; const o = stan.kroki[stan.kroki.length - 1]; if (o && o.stan === 'ok') o.done = true; stan.koniec = { ok: true, tekst: t || T('Gotowe.', 'Done.') }; otworz(); s.emit(); },
      // ten sam tekst co uwaga (uwaga → ostatniProblem → blad) tylko raz, w wyniku na dole (Grzegorz 05/12/2026: „Update zdjęć”, „Update notatek”):
      // opis kroku znika (krok zostaje z samym ✗), a wiersz, który uwaga sama dodała (bez bieżącego kroku), wypada
      blad(t) { const b = biezacy(), m = opisBledu(t); if (b) { b.stan = 'blad'; } stan.kroki = stan.kroki.filter(k => !(k.zUwagi && k.tekst === m)); stan.kroki.forEach(k => { if (k.opis === m) k.opis = ''; }); stan.koniec = { ok: false, tekst: m }; otworz(); s.emit(); },
      zamknij() { if (!otwarte) return; stan.zamknij = true; s.emit(); }
    };
    return api;
  }
  const OESTCzesci = { pokaz, okno, montuj, plotno, sluchacze, kroki, ladowanie: ladowanieApi };
  w.OESTCzesci = OESTCzesci;
  return OESTCzesci;
}
