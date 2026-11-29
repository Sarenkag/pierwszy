<!-- Zakładka 4 „Zamknięcie” (Grzegorz 29/11/2026: jeden wybór „Co zrobiłem”, jeden „Podgląd Job Sheet”): wybór, tekst końcowy, raport (EN)
     do poprawy. „Wyślij do Vantify”, „Wyślij do siebie” i „Zakończ zadanie” są pod podglądem – wszystkie na tym samym, zbudowanym raz pliku. -->
<template>
  <div>
    <ion-card>
      <WyborPracy :w="d.wyborPracy" @wybierz="v => A.akcja('action', { id: v })"></WyborPracy>
      <TekstKoncowy :t="d.tekstKoncowy" @wybierz="v => A.akcja('closing-pick', { value: v })" @pole="v => A.pole('closingText', v)"></TekstKoncowy>
      <ion-item><ion-textarea label-placement="stacked" :label="d.koniec.etRaport" data-rx-field="reportText" :auto-grow="true" :rows="2" :maxlength="30000" :value="d.koniec.raport" @ionInput="e => A.pole('reportText', e.detail.value)"></ion-textarea></ion-item>
      <ion-button v-if="d.koniec.przywroc" fill="clear" size="small" data-akcja="przywroc" @click="A.akcja('report-reset')">{{ d.koniec.przywroc }}</ion-button>
    </ion-card>
    <div class="ion-padding-horizontal">
      <ion-button expand="block" data-akcja="podglad" @click="A.akcja('sum-view')">{{ d.koniec.podglad }}</ion-button>
      <ion-button v-if="d.usunSzkic" expand="block" fill="outline" data-akcja="usun-szkic" @click="A.akcja('drop-draft')">{{ d.usunSzkic }}</ion-button>
    </div>
  </div>
</template>

<script setup>
import { IonCard, IonItem, IonTextarea, IonButton } from '@ionic/vue';
import WyborPracy from '../../czesci/WyborPracy.vue';
import TekstKoncowy from '../../czesci/TekstKoncowy.vue';
defineProps({ T: Function, d: Object });
const A = window.OESTReactiveUI;
</script>
