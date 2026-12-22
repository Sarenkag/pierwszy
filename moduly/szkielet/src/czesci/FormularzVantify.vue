<!-- Formularz zakładania zlecenia w Vantify (Reactive, Grzegorz 22/12/2026): okienko (Okno.vue przez OESTCzesci.okno).
     Etykiety i opcje przychodzą z modułu, część niczego nie pisze i nie liczy.
     kontroler: { dane() → { summary, description, etSummary, etDescription, priorytety: [{ wartosc, tekst }], priorytet, etPriorytet,
                grupy: [{ wartosc, tekst }], grupa, etGrupa, zdjecia }, akcja('ustaw', 'summary' | 'description' | 'priorytet' | 'grupa', wartość) }. -->
<template>
  <div>
    <ion-item><ion-input label-placement="stacked" :label="d.etSummary" :maxlength="250" :value="d.summary" @ionInput="e => kontroler.akcja('ustaw', 'summary', e.detail.value)"></ion-input></ion-item>
    <ion-item><ion-textarea label-placement="stacked" :label="d.etDescription" :rows="6" :auto-grow="true" :value="d.description" @ionInput="e => kontroler.akcja('ustaw', 'description', e.detail.value)"></ion-textarea></ion-item>
    <ion-item v-if="d.priorytety.length"><ion-select :label="d.etPriorytet" :value="d.priorytet" @ionChange="e => kontroler.akcja('ustaw', 'priorytet', e.detail.value)"><ion-select-option v-for="p in d.priorytety" :key="p.wartosc" :value="p.wartosc">{{ p.tekst }}</ion-select-option></ion-select></ion-item>
    <ion-item v-if="d.grupy.length"><ion-select :label="d.etGrupa" :value="d.grupa" @ionChange="e => kontroler.akcja('ustaw', 'grupa', e.detail.value)"><ion-select-option v-for="g in d.grupy" :key="g.wartosc" :value="g.wartosc">{{ g.tekst }}</ion-select-option></ion-select></ion-item>
    <ion-note>{{ d.zdjecia }}</ion-note>
  </div>
</template>

<script setup>
import { IonItem, IonInput, IonTextarea, IonSelect, IonSelectOption, IonNote } from '@ionic/vue';
import { uzyjKontrolera } from './kontroler.js';
const props = defineProps({ T: Function, kontroler: Object });
const d = uzyjKontrolera(props.kontroler);
</script>