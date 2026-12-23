// Start Ionic – JEDNO miejsce w całej apce. Każda aplikacja Vue szkieletu (Rama w main.js, części w czesci.js) woła uzyjIonic(app).
// Pierwsze wywołanie uruchamia Ionic (tryb md, systemowy Wstecz); kolejne nic nie robią – drugi start dodałby drugi nasłuch Wstecz.
// Bez startu Ionic przed pierwszym komponentem: tryb „undefined”, puste style w środku elementów (ekran inspekcji 25.11.2026: gołe przyciski, czarne trójkąty).
// Ruch okien (Grzegorz 22/12/2026, ui13): wejście = wyblknięcie + wyrosnięcie z 0.86 (wyPop), wyjście = wyblknięcie + zwinięcie do 0.86 (wyOut);
// arkusz wyboru wjeżdża od dołu; tło wyblęka osobno (--ruch-okno-tlo-czas). Czasy czytane z tabeli ruchu moduly/wyglad/wyglad.css (--ruch-okno-*),
// nie hardkodowane. Ograniczony ruch (:root[data-settings-motion=reduce]) → samo wyblknięcie, bez ruchu.
// ion-popover zostaje przy wbudowanej animacji Ionic: pozycjonowanie względem wyzwalacza siedzi wewnątrz funkcji animacji
// Ionic, której nie ma eksportu – własna animacja zarysowałaby okienko w rogu ekranu.
import { IonicVue, createAnimation } from '@ionic/vue';
function czasZeZmiennej(s, nazwa, domyslny) { const x = parseFloat(s.getPropertyValue(nazwa)); return Number.isFinite(x) ? x * 1000 : domyslny; }
function ruch() {
  const s = getComputedStyle(document.documentElement);
  return {
    otwarcie: czasZeZmiennej(s, '--ruch-okno-czas', 220), zamkniecie: czasZeZmiennej(s, '--ruch-okno-zamkniecie-czas', 180),
    tlo: czasZeZmiennej(s, '--ruch-okno-tlo-czas', 200), krzywa: s.getPropertyValue('--ruch-okno-easing').trim() || 'cubic-bezier(.2,.8,.2,1)',
    redukcja: document.documentElement.matches('[data-settings-motion=reduce]')
  };
}
// wnętrze alertu/arkusza jest w light DOM, modala w shadow (jak getElementRoot w Ionic) – szukaj w jednym miejscu
const wnetrze = (baseEl, selektor) => (baseEl.shadowRoot || baseEl).querySelector(selektor);
function oknoKlatki(el, r, we, slupka) {
  if (!el) return createAnimation();
  const a = createAnimation().addElement(el);
  if (r.redukcja) a.fromTo('opacity', we ? 0.01 : 1, we ? 1 : 0);
  else if (slupka) a.keyframes(we ? [{ offset: 0, opacity: '0.01', transform: 'translateY(100%)' }, { offset: 1, opacity: '1', transform: 'translateY(0%)' }]
    : [{ offset: 0, opacity: '1', transform: 'translateY(0%)' }, { offset: 1, opacity: '0', transform: 'translateY(100%)' }]);
  else a.keyframes(we ? [{ offset: 0, opacity: '0.01', transform: 'scale(0.86)' }, { offset: 1, opacity: '1', transform: 'none' }]
    : [{ offset: 0, opacity: '1', transform: 'none' }, { offset: 1, opacity: '0', transform: 'scale(0.86)' }]);
  return a.duration(we ? r.otwarcie : r.zamkniecie);
}
function tloKlatki(baseEl, r, we) {
  const el = wnetrze(baseEl, 'ion-backdrop');
  if (!el) return createAnimation();
  const a = createAnimation().addElement(el).fromTo('opacity', we ? 0.01 : 'var(--backdrop-opacity)', we ? 'var(--backdrop-opacity)' : 0).duration(we ? r.tlo : r.zamkniecie);
  return we ? a.beforeStyles({ 'pointer-events': 'none' }).afterClearStyles(['pointer-events']) : a;
}
function oknoAnimacja(baseEl, selektor, we, slupka) {
  const r = ruch();
  return createAnimation().addElement(baseEl).easing(r.krzywa).duration(we ? r.otwarcie : r.zamkniecie)
    .addAnimation([tloKlatki(baseEl, r, we), oknoKlatki(wnetrze(baseEl, selektor), r, we, slupka)]);
}
// Części na pełny ekran (data-oest-czesc: aparat, edycja zdjęcia, nagrywanie, odczyt) są ekranami, nie oknami:
// zachowują ruch Ionic sprzed ui13 (translateY(40px) + wyblknięcie, 280/200 ms); rośnięcie/zwinięcie z 0.86
// jest tylko dla okien pop-up (Grzegorz 22/12/2026). Ograniczony ruch → samo wyblknięcie.
function czescAnimacja(baseEl, we) {
  const r = ruch();
  const a = createAnimation().addElement(baseEl)
    .easing(we ? 'cubic-bezier(0.36,0.66,0.04,1)' : 'cubic-bezier(0.47,0,0.745,0.715)')
    .duration(we ? 280 : 200);
  const tlo = wnetrze(baseEl, 'ion-backdrop');
  if (tlo) a.addAnimation(createAnimation().addElement(tlo).fromTo('opacity', we ? 0.01 : 'var(--backdrop-opacity)', we ? 'var(--backdrop-opacity)' : 0));
  const w = wnetrze(baseEl, '.modal-wrapper');
  if (w) {
    const wa = createAnimation().addElement(w);
    if (r.redukcja) wa.fromTo('opacity', we ? 0.01 : 1, we ? 1 : 0);
    else wa.keyframes(we ? [{ offset: 0, opacity: '0.01', transform: 'translateY(40px)' }, { offset: 1, opacity: '1', transform: 'translateY(0px)' }]
      : [{ offset: 0, opacity: '1', transform: 'translateY(0px)' }, { offset: 1, opacity: '0', transform: 'translateY(40px)' }]);
    a.addAnimation(wa);
  }
  return a;
}
const KONFIG = { mode: 'md', hardwareBackButton: true, animated: true, swipeBackEnabled: false,
  alertEnter: b => oknoAnimacja(b, '.alert-wrapper', true), alertLeave: b => oknoAnimacja(b, '.alert-wrapper', false),
  actionSheetEnter: b => oknoAnimacja(b, '.action-sheet-wrapper', true, true), actionSheetLeave: b => oknoAnimacja(b, '.action-sheet-wrapper', false, true),
  modalEnter: b => b.hasAttribute('data-oest-czesc') ? czescAnimacja(b, true) : oknoAnimacja(b, '.modal-wrapper', true),
  modalLeave: b => b.hasAttribute('data-oest-czesc') ? czescAnimacja(b, false) : oknoAnimacja(b, '.modal-wrapper', false) };
let wystartowal = false;
export function uzyjIonic(app) {
  if (wystartowal) return;
  wystartowal = true;
  app.use(IonicVue, KONFIG);
}