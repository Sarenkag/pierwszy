<!-- Klocek listy – JEDEN w całej apce (Grzegorz 04/11 i 07/11/2026; 23/11: linia 1 = nazwa + numer zlecenia Vantify, pigułka statusu w linii 2): inspekcje, dzień w Kalendarzu, Reactive, grupy, raporty.
     Każde miejsce stałe; lista tylko podaje dane (zwykły obiekt z modułu), klocek niczego nie liczy:
       { id, grupa (kolor paska z lewej: fire/water/elec/mech/sub – kolory w szkielet.css), nazwa, znak ('TA', 'TB/L13'), czestotliwosc ('3M'), formularz ('brak'|'ok'|'blad'), status: { tryb } | { tekst, ton },
         opis, termin: { tekst, ton: ''|'jutro'|'red' }, numer (zlecenie Vantify, linia 1 na prawo od nazwy, w całości – nazwa skracana „…”; linia 3 ma stałe miejsca jak na main, usterki z miejscem także bez usterek – Grzegorz 23/11: „Stałe miejsca, numer w 1. linii”), opisKolko (kółko ion-spinner przed opisem, gdy coś trwa w tle – np. Reactive „sprawdzam pliki” w Vantify), opisTon (kolor Ionic opisu – wtedy kursywą: szkielet.css, wyjątek w quality/wyjatki-ionic.json; np. status Vantify w Reactive, Grzegorz 26/11/2026), procent, ikony: [{ rodzaj: 'zdjecia'|'pytania'|'usterki'|'notatki'|'wysylka', n, ton, nieaktywna (miejsce zostaje, ikona i liczba szare – kolor Ionic „medium”, bez własnego CSS – nie dotyczy tego klocka, np. pytania w Reactive; Grzegorz 29/11/2026) }],
         miniatura (adres obrazka), przygaszony (planowane / gotowe na końcu), szary (szara ramka: Reactive „Nie interesuje mnie”), akcja ('Otwórz') }
     Wygląd jak dotąd (szkielet.css, .oest-klocek: szkło, pasek grupy z lewej, odstępy i separatory jak w moduly/klocek). Stuknięcie w dowolne miejsce: zdarzenie „wybierz” (bez strzałki z prawej – Grzegorz 23/11); przytrzymanie ~0,4 s: zdarzenie „przytrzymaj” (informacje o inspekcji). -->
<template>
  <ion-card button class="oest-klocek" :disabled="k.wylaczony" :data-id="k.id" :data-day="k.day || undefined" :data-grupa="k.grupa || undefined" :data-przygaszony="k.przygaszony || undefined" :data-szary="k.szary || undefined" :aria-description="k.akcja || undefined" @click="klik" @pointerdown="wcisnij" @pointermove="rusz" @pointerup="pusc" @pointerleave="pusc" @pointercancel="pusc" @contextmenu.prevent>
    <div class="oest-kr">
      <img v-if="k.miniatura" :src="k.miniatura" alt="">
      <h2>{{ k.nazwa }}</h2>
      <span v-if="k.numer" class="oest-knr">{{ k.numer }}</span>
    </div>
    <div v-if="k.znak !== undefined || k.czestotliwosc || k.formularz || k.opis || k.status" class="oest-kr">
      <span v-if="k.znak !== undefined" class="oest-klok">{{ k.znak }}</span>
      <template v-if="k.czestotliwosc != null"><ion-icon :icon="I.czest" aria-hidden="true"></ion-icon><strong class="oest-kcz">{{ k.czestotliwosc }}</strong></template>
      <ion-icon v-if="k.formularz" :icon="I.dokument" :data-ton="k.formularz" :aria-label="k.formularz === 'ok' ? T('Zdjęcie formularza: dodane', 'Form photo: added') : k.formularz === 'blad' ? T('Zdjęcie formularza: brak, wymagane', 'Form photo: missing, required') : T('Zdjęcie formularza: brak', 'Form photo: none')"></ion-icon>
      <span v-if="k.opis" class="oest-kopis"><ion-spinner v-if="k.opisKolko" name="crescent" aria-hidden="true"></ion-spinner><ion-text v-if="k.opisTon" :color="k.opisTon">{{ k.opis }}</ion-text><template v-else>{{ k.opis }}</template></span>
      <span class="oest-kodstep"></span>
      <Pigulka v-if="k.status" :T="T" :tryb="k.status.tryb" :tekst="k.status.tekst" :ton="k.status.ton"></Pigulka>
    </div>
    <div v-if="k.termin || widoczne.length" class="oest-kr oest-kr3">
      <template v-if="k.termin"><ion-icon :icon="I.termin" aria-hidden="true"></ion-icon><span class="oest-kdt" :data-ton="k.termin.ton || undefined">{{ k.termin.tekst }}</span></template>
      <template v-for="(x, i) in widoczne" :key="i">
        <span v-if="x.rodzaj === 'usterki'" class="oest-kus" :data-pusty="pusty(x) || undefined"><ion-icon :icon="I.usterki" :data-ton="x.ton || undefined" :aria-label="nazwaIkony(x.rodzaj)" :aria-hidden="pusty(x) ? 'true' : undefined"></ion-icon><strong data-rodzaj="usterki">{{ x.n }}</strong></span>
        <template v-else><span class="oest-ksep"></span><ion-icon :icon="I[x.rodzaj] || I.punkt" :data-ton="x.ton || undefined" :color="x.nieaktywna ? 'medium' : undefined" :aria-label="nazwaIkony(x.rodzaj)" :aria-hidden="nazwaIkony(x.rodzaj) ? undefined : 'true'"></ion-icon><strong v-if="!x.sama" :data-rodzaj="x.rodzaj"><ion-text v-if="x.nieaktywna" color="medium">{{ x.n }}</ion-text><template v-else>{{ x.n }}</template></strong></template>
      </template>
    </div>
    <ion-progress-bar v-if="k.procent != null" :value="(k.procent || 0) / 100" :color="k.procent >= 100 ? 'success' : 'primary'"></ion-progress-bar>
  </ion-card>
</template>

<script setup>
import { computed } from 'vue';
import { IonCard, IonIcon, IonProgressBar, IonSpinner, IonText } from '@ionic/vue';
import { barChartOutline, documentTextOutline, calendarClearOutline, imageOutline, checkboxOutline, warningOutline, micOutline, paperPlaneOutline, ellipseOutline } from 'ionicons/icons';
import Pigulka from './Pigulka.vue';
const props = defineProps({ T: Function, k: Object });
const emit = defineEmits(['wybierz', 'przytrzymaj']);
const I = { czest: barChartOutline, dokument: documentTextOutline, termin: calendarClearOutline, zdjecia: imageOutline, pytania: checkboxOutline, usterki: warningOutline, notatki: micOutline, wysylka: paperPlaneOutline, punkt: ellipseOutline };
// usterki: stałe miejsce w linii 3 także bez usterek (puste, niewidoczne – jak .kus na main); pozostałe ikony tylko z liczbą,
// albo sama ikona bez liczby (x.sama – Reactive: częstotliwość i formularz pod pigułką, Grzegorz 26/11/2026)
const pusty = x => x.n === '' || x.n == null;
const widoczne = computed(() => (props.k.ikony || []).filter(x => x && (x.rodzaj === 'usterki' || x.sama || !pusty(x))));
function nazwaIkony(rodzaj) {
  if (rodzaj === 'zdjecia') return props.T('Zdjęcia', 'Photos');
  if (rodzaj === 'pytania') return props.T('Pytania', 'Questions');
  if (rodzaj === 'usterki') return props.T('Usterki', 'Issues');
  if (rodzaj === 'notatki') return props.T('Notatki', 'Notes');
  if (rodzaj === 'wysylka') return props.T('Wysyłka', 'Sending');
  if (rodzaj === 'czest') return props.T('Częstotliwość', 'Frequency');
  if (rodzaj === 'dokument') return props.T('Formularz', 'Form');
  return undefined;
}
// przytrzymanie ~0,4 s (bez ruchu palca > 10 px) = informacje; po nim zwykłe stuknięcie się nie liczy
let zegar = null, przytrzymany = false, x0 = 0, y0 = 0;
function wcisnij(e) { przytrzymany = false; x0 = e.clientX; y0 = e.clientY; clearTimeout(zegar); zegar = setTimeout(() => { zegar = null; przytrzymany = true; try { navigator.vibrate && navigator.vibrate(20); } catch (er) {} /* blad-ok: optional vibration probe, the long press works without it */ emit('przytrzymaj', props.k); }, 400); }
function rusz(e) { if (zegar && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) { clearTimeout(zegar); zegar = null; } }
function pusc() { clearTimeout(zegar); zegar = null; }
function klik() { if (przytrzymany) { przytrzymany = false; return; } emit('wybierz', props.k); }
</script>
