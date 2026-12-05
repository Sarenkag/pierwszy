<!-- Lista kroków dłuższej operacji (Grzegorz 29/11/2026: „wyskakuje tabelka… łączę z Dyskiem – tik na zielono… zadanie ukończone, sukces”):
     JEDNA dla całej apki. Okienko (Okno.vue przez OESTCzesci.kroki). Wygląd (Grzegorz 05/12/2026): tekst kroku po lewej, status w jednej
     kolumnie po prawej – w trakcie kółko, zrobiony zielony ✓, ostatni krok udanej operacji zielone „Done”, błąd czerwony ✗ z powodem pod spodem;
     cytat (np. treść notatki) w drugiej linii, szary, ucięty do jednej linii (bez kursywy i bez kropek – decyzja Grzegorza 05/12/2026). Na dole wynik. Bez przycisków: na końcu okienko zostaje,
     a jedno stuknięcie w ekran je zamyka (zdarzenie „stuk”; Wstecz zamyka zawsze, praca idzie dalej w tle).
     kontroler: { dane() → { kroki: [{ tekst, stan: 'trwa'|'ok'|'blad', opis, cytat, done }], koniec: null | { ok, tekst }, zamknij }, na(fn) }. -->
<template>
  <ion-list lines="none">
    <ion-item v-for="(k, i) in d.kroki" :key="i" :data-krok="k.stan">
      <ion-label>
        <h3 class="ion-text-wrap">{{ k.tekst }}</h3>
        <p v-if="k.cytat">{{ k.cytat }}</p>
        <p v-if="k.opis" class="ion-text-wrap"><ion-text color="danger">{{ k.opis }}</ion-text></p>
      </ion-label>
      <ion-spinner v-if="k.stan === 'trwa'" slot="end" name="crescent"></ion-spinner>
      <ion-text v-else-if="k.stan === 'ok' && k.done" slot="end" color="success"><b>Done</b></ion-text>
      <ion-icon v-else slot="end" :icon="k.stan === 'ok' ? checkmark : close" :color="k.stan === 'ok' ? 'success' : 'danger'" :aria-label="k.stan === 'ok' ? 'OK' : T('Błąd', 'Error')"></ion-icon>
    </ion-item>
    <ion-item v-if="d.koniec" data-krok="koniec">
      <ion-label class="ion-text-wrap"><h2><ion-text :color="d.koniec.ok ? undefined : 'danger'">{{ d.koniec.tekst }}</ion-text></h2></ion-label>
    </ion-item>
  </ion-list>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue';
import { IonList, IonItem, IonLabel, IonIcon, IonSpinner, IonText } from '@ionic/vue';
import { checkmark, close } from 'ionicons/icons';
const props = defineProps({ T: Function, kontroler: Object });
const emit = defineEmits(['przyciski', 'zamknij', 'stuk']);
const kopia = x => ({ kroki: x.kroki.map(k => ({ ...k })), koniec: x.koniec ? { ...x.koniec } : null });
const d = ref(kopia(props.kontroler.dane()));
emit('przyciski', false);
emit('stuk', !!d.value.koniec);
const wylacz = props.kontroler.na(x => { if (x.zamknij) { emit('zamknij', false); return; } d.value = kopia(x); emit('stuk', !!x.koniec); });
onBeforeUnmount(wylacz);
</script>
