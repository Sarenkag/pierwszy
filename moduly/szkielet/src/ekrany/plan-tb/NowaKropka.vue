<!-- Treść okienka „Nowa kropka” na planie Tower B (OESTOkna.okno, Okno.vue): gdzie, co tu jest (Gaśnica / Urządzenie) i nazwa.
     Dane dla okienka: { typ: 'gasnica' | 'urzadzenie', nazwa }; zapis robi OESTPlanTB.dodaj (app/www/plan-tb.js). -->
<template>
  <div>
    <p>{{ miejsce }}</p>
    <ion-item>
      <ion-select :label="T('Co tu jest', 'What is here')" label-placement="stacked" interface="popover" :value="typ" data-akcja="typ-kropki" @ionChange="e => { typ = e.detail.value; wyslij(); }">
        <ion-select-option value="gasnica">{{ T('Gaśnica', 'Extinguisher') }}</ion-select-option>
        <ion-select-option value="urzadzenie">{{ T('Urządzenie', 'Device') }}</ion-select-option>
      </ion-select>
    </ion-item>
    <ion-item>
      <ion-input :label="T('Nazwa (np. Firexo 2 l, DB-TB-…)', 'Name (e.g. Firexo 2 l, DB-TB-…)')" label-placement="stacked" autocomplete="off" :value="nazwa" @ionInput="e => { nazwa = e.detail.value || ''; wyslij(); }"></ion-input>
    </ion-item>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { IonItem, IonSelect, IonSelectOption, IonInput } from '@ionic/vue';
defineProps({ T: Function, miejsce: String });
const emit = defineEmits(['dane']);
const typ = ref('gasnica'), nazwa = ref('');
function wyslij() { emit('dane', { typ: typ.value, nazwa: nazwa.value }); }
onMounted(wyslij);
</script>
