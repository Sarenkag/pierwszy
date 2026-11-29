<!-- Lista kroków dłuższej operacji (Grzegorz 29/11/2026: „wyskakuje tabelka… łączę z Dyskiem – tik na zielono… zadanie ukończone, sukces”):
     JEDNA dla całej apki. Okienko (Okno.vue przez OESTCzesci.kroki): krok, który trwa – kółko; zrobiony – zielony ✓; błąd – czerwony ✗ z powodem;
     Na dole wynik: „Gotowe” albo czego brakuje. Przycisk „Zamknij” pojawia się dopiero na końcu (Wstecz zamyka zawsze,
     praca idzie dalej w tle). kontroler: { dane() → { kroki: [{ tekst, stan: 'trwa'|'ok'|'blad', opis }], koniec: null | { ok, tekst }, zamknij }, na(fn) }. -->
<template>
  <ion-list lines="none">
    <ion-item v-for="(k, i) in d.kroki" :key="i" :data-krok="k.stan">
      <ion-spinner v-if="k.stan === 'trwa'" slot="start" name="crescent"></ion-spinner>
      <ion-icon v-else slot="start" :icon="k.stan === 'ok' ? checkmarkCircle : closeCircle" :color="k.stan === 'ok' ? 'success' : 'danger'" aria-hidden="true"></ion-icon>
      <ion-label class="ion-text-wrap"><h3>{{ k.tekst }}</h3><p v-if="k.opis">{{ k.opis }}</p></ion-label>
    </ion-item>
    <ion-item v-if="d.koniec" data-krok="koniec">
      <ion-icon slot="start" :icon="d.koniec.ok ? checkmarkDoneCircle : alertCircle" :color="d.koniec.ok ? 'success' : 'danger'" aria-hidden="true"></ion-icon>
      <ion-label class="ion-text-wrap"><h2>{{ d.koniec.tekst }}</h2></ion-label>
    </ion-item>
  </ion-list>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue';
import { IonList, IonItem, IonLabel, IonIcon, IonSpinner } from '@ionic/vue';
import { checkmarkCircle, closeCircle, checkmarkDoneCircle, alertCircle } from 'ionicons/icons';
const props = defineProps({ T: Function, kontroler: Object });
const emit = defineEmits(['przyciski', 'zamknij']);
const kopia = x => ({ kroki: x.kroki.map(k => ({ ...k })), koniec: x.koniec ? { ...x.koniec } : null });
const d = ref(kopia(props.kontroler.dane()));
emit('przyciski', !!d.value.koniec);
const wylacz = props.kontroler.na(x => { if (x.zamknij) { emit('zamknij', false); return; } d.value = kopia(x); emit('przyciski', !!x.koniec); });
onBeforeUnmount(wylacz);
</script>
