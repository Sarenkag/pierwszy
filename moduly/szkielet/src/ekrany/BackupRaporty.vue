<!-- Odzyskiwanie raportów z kopii: zakres dat i zaznaczenia. Przebieg i reguły: moduly/raporty/odtworz.js; wywołanie: OESTBackupRaporty.uruchom() (app/www/backup-raporty.js) – tu tylko komponenty Ionic. -->
<template>
  <div class="ion-padding oest-ekran">
    <ion-card>
      <ion-list-header>{{ T('Zakres raportów', 'Report range') }}</ion-list-header>
      <PoleDaty :T="T" id="od" :label="T('Od', 'From')" :value="zakres.od" @zmiana="zakres.od = $event"></PoleDaty>
      <PoleDaty :T="T" id="do" :label="T('Do', 'To')" :value="zakres.do" @zmiana="zakres.do = $event"></PoleDaty>
    </ion-card>
    <ion-card v-for="g in GRUPY" :key="g.id">
      <ion-list-header>{{ T(g.pl, g.en) }}</ion-list-header>
      <ion-item v-for="p in g.pola" :key="p.k"><ion-checkbox label-placement="end" :checked="!!zaznaczone[p.k]" @ionChange="zaznaczone[p.k] = $event.detail.checked">{{ T(p.pl, p.en) }}</ion-checkbox></ion-item>
      <ion-note v-if="!zaznaczoneWGrupie(g)" class="ion-padding-horizontal">{{ T('Brak wyboru: ', 'Nothing ticked: ') + nazwyBrakujace(g) }}</ion-note>
    </ion-card>
    <ion-button expand="block" :disabled="!gotowe" @click="wyslij">{{ T('Wyślij', 'Send') }}</ion-button>
    <ion-note v-if="blad" role="status" aria-live="polite" color="danger">{{ blad }}</ion-note>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { IonCard, IonListHeader, IonItem, IonCheckbox, IonButton, IonNote } from '@ionic/vue';
import PoleDaty from '../czesci/PoleDaty.vue';
const props = defineProps({ T: Function, wersja: Number });
const B = window.OESTBackupRaporty;
const zakres = ref({ od: '', do: '' });
const zaznaczone = ref({ reactive: false, ppm: false, pdf: false, word: false, firmowy: false, prywatny: false, telefon: false });
const GRUPY = [
  { id: 'rodzaj', pl: 'Rodzaj raportu', en: 'Report kind', pola: [{ k: 'reactive', pl: 'Reactive', en: 'Reactive' }, { k: 'ppm', pl: 'PPM', en: 'PPM' }] },
  { id: 'plik', pl: 'Rodzaj pliku', en: 'File type', pola: [{ k: 'pdf', pl: 'PDF', en: 'PDF' }, { k: 'word', pl: 'Word', en: 'Word' }] },
  { id: 'miejsce', pl: 'Gdzie dostarczyć', en: 'Where to deliver', pola: [{ k: 'firmowy', pl: 'Mail firmowy', en: 'Work email' }, { k: 'prywatny', pl: 'Mail prywatny', en: 'Private email' }, { k: 'telefon', pl: 'Telefon', en: 'Phone' }] }
];
const blad = ref('');
const zaznaczoneWGrupie = g => g.pola.some(p => zaznaczone.value[p.k]);
const nazwyBrakujace = g => g.pola.filter(p => !zaznaczone.value[p.k]).map(p => props.T(p.pl, p.en)).join(', ');
const gotowe = computed(() => GRUPY.every(zaznaczoneWGrupie));
// Drugie stuknięcie w trakcie przebiegu otwiera okno kroków ponownie: reguła jest w moduly/raporty/odtworz.js, tu tylko przekazanie zaznaczeń.
async function wyslij() {
  blad.value = '';
  try { await B.uruchom(Object.assign({}, zakres.value, zaznaczone.value)); } catch (e) { blad.value = String((e && e.message) || e); }
}
</script>