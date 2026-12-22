<!-- Pasek wysyłki raportów – JEDEN w całej apce, w stopce ramy (poza przewijaniem): lampka sieci, „Wysyłam raport 1/2”, czekam na Wi‑Fi,
     wysłano, błąd + Ponów; stuknięcie rozwija opis i przyciski nad paskiem. Dane i logika: moduly/wysylka (OESTSender.stan() i zdarzenie
     „oest:wysylka”); przyciski wołają OESTSender.akcja(a). Pasek niczego nie liczy.
     Wygląd piksel w piksel jak dawny pasek na main (.oest-sbar w moduly/wysylka i lampka z moduly/znacznik) – pasek jest na ~40 ekranach,
     więc ten sam układ: rząd 29 px, lampka 8 px z poświatą, kropka stanu 10 px, ▴ jako znak; style: szkielet.css (.oest-sbar*).
     Lampka „Dysk” (Grzegorz 05/12/2026: „kropka jak Dane”): synchronizacja telefon ↔ tablet (moduly/synchronizacja, OESTSynchronizacja.lampka()
      i zdarzenie „oest:synchronizacja”): zielona = wszystko na Dysku, żółta = zmiany niewysłane (też bez sieci), czerwona = limit na dziś albo pauza przy 5% wolnego miejsca; tekst pokazuje szacunek MB do pobrania i wysłania (Grzegorz 18/12/2026). -->
<!-- czytnik ekranu: ogłasza tylko tekst stanu wysyłki (role=status na .oest-sbar-t), nie cały pasek (przegląd 07/12/2026, 3.10) -->
<template>
  <div v-if="s.widoczny" id="oest-pasek-wysylki" class="oest-sbar" :class="[s.ton, s.otwarty ? 'open' : '']">
    <div v-if="s.otwarty" class="oest-sbar-m oest-rowne">
      <small v-if="s.opis">{{ s.opis }}</small>
      <ion-button v-for="b in s.przyciski" :key="b.a" :data-a="b.a" :class="b.glowny ? 'oest-sbar-go' : 'oest-sbar-b'" fill="outline" @click="akcja(b.a)">{{ b.tekst }}</ion-button>
    </div>
    <ion-progress-bar class="oest-sbar-p" :value="s.postep || 0"></ion-progress-bar>
    <div class="oest-sbar-r" data-a="toggle" role="button" tabindex="0" :aria-expanded="!!s.otwarty" @click="akcja('toggle')" @keydown.enter="akcja('toggle')">
      <span class="oest-sbar-n" :class="s.siec.stan"><span class="oest-sbar-l"></span><span>{{ s.siec.tekst }}</span></span>
      <span v-if="dysk" class="oest-sbar-n" :class="KOLOR[dysk]" data-lampka="dysk"><span class="oest-sbar-l" role="img" :aria-label="opisLampka()"></span><span>{{ tekstDysk() }}</span></span>
      <span class="oest-sbar-i"></span>
      <span class="oest-sbar-t" role="status">{{ s.tekst }}</span>
      <span aria-hidden="true">▴</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { IonButton, IonProgressBar } from '@ionic/vue';
const props = defineProps({ T: Function });
const T = (pl, en) => (props.T ? props.T(pl, en) : pl);
const PUSTY = { widoczny: false, siec: {}, przyciski: [] };
const s = ref(PUSTY);
const S = () => window.OESTSender;
const Y = () => window.OESTSynchronizacja;
const KOLOR = { ok: 'on', czeka: 'mid', limit: 'off', miejsce: 'off' };
const dysk = ref(Y() && Y().lampka ? Y().lampka() : '');
const szacunek = ref(null);
function megabajty(bajty) { return Math.max(0.1, Math.round((bajty / 1048576) * 10) / 10); }
function tekstDysk() {
  if (dysk.value === 'miejsce') return T('Synchronizacja wstrzymana: mało miejsca na urządzeniu', 'Sync paused: device storage almost full');
  if (dysk.value === 'limit') return T('Limit synchronizacji na dziś', 'Sync limit reached for today');
  const sz = szacunek.value;
  const czesci = [];
  if (sz && sz.pobrac > 0) czesci.push('↓ ' + megabajty(sz.pobrac) + ' MB');
  if (sz && sz.wyslac > 0) czesci.push('↑ ' + megabajty(sz.wyslac) + ' MB');
  return T('Dysk', 'Drive') + (czesci.length ? ' · ' + czesci.join(' ') : '');
}
function opisLampka() {
  if (dysk.value === 'ok') return T('wszystko zapisane', 'all saved');
  if (dysk.value === 'czeka') return T('zmiany czekają na wysłanie', 'changes waiting to be sent');
  return T('wstrzymane', 'paused');
}
function czytajDysk(e) { const d = e && e.detail; dysk.value = d && d.lampka ? d.lampka : Y() && Y().lampka ? Y().lampka() : ''; if (d && d.szacunek) szacunek.value = d.szacunek; }
function czytaj(e) { const d = e && e.detail; s.value = d || (S() && S().stan ? S().stan() : PUSTY); }
function akcja(a) { if (S() && S().akcja) S().akcja(a); }
onMounted(() => { if (Y() && Y().szacunek) szacunek.value = Y().szacunek(); czytaj(); czytajDysk(); window.addEventListener('oest:wysylka', czytaj); window.addEventListener('oest:synchronizacja', czytajDysk); });
onUnmounted(() => { window.removeEventListener('oest:wysylka', czytaj); window.removeEventListener('oest:synchronizacja', czytajDysk); });
</script>
