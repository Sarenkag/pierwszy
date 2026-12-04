<!-- Nagłówek karty – JEDEN w całej inspekcji (Grzegorz 28/11/2026, propozycja v2: góra, środek i dół „jednolicie”).
     Ikonka w kolorowym kwadracie (bez ikona – bez kwadratu: karta pomieszczenia, Grzegorz 04/12/2026), nazwa i druga linia (slot), z prawej pigułka/licznik/strzałka (slot end – elementy ze slot="end").
     Ten sam w karcie inspekcji (góra), w karcie grupy pytań (środek) i w karcie Wysyłka (dół). przycisk = cały nagłówek do stuknięcia (zwijanie grupy).
     Slot „wiersz” (opcjonalny) = drugi wiersz tego samego nagłówka, to samo tło, bez kreski między wierszami (góra inspekcji: etap | termin | ⚙ ⋮, Grzegorz 28/11/2026).
     <NaglowekKarty :ikona="layersOutline" przycisk @click="…"><h2>Nazwa</h2><p>Tower A · L1</p><template #end><ion-chip slot="end">4/4 OK</ion-chip></template></NaglowekKarty> -->
<template>
  <ion-item v-bind="$attrs" data-ui="naglowek" :button="przycisk" :detail="false" :lines="$slots.wiersz ? 'none' : 'full'">
    <ion-thumbnail v-if="ikona" slot="start"><ion-icon :icon="ikona" aria-hidden="true"></ion-icon></ion-thumbnail>
    <ion-label class="ion-text-wrap"><slot /></ion-label>
    <slot name="end" />
  </ion-item>
  <ion-item v-if="$slots.wiersz" data-ui="naglowek wiersz" lines="full"><slot name="wiersz" /></ion-item>
</template>

<script setup>
import { IonItem, IonThumbnail, IonIcon, IonLabel } from '@ionic/vue';
defineOptions({ inheritAttrs: false }); // dwa wiersze = dwa elementy; @click i aria-* idą na pierwszy wiersz
defineProps({ ikona: String, przycisk: Boolean });
</script>
