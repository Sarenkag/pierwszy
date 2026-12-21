<!-- Aparat przy punkcie: kwadracik z licznikiem zdjęć (data-ui="kwadrat") i wspólne okienko wyboru (OESTOkna.wybor) – Z galerii / Zrób zdjęcie /
     Przejrzyj dodane (N). Jeden klocek dla aparatu przy pytaniu (Pytanie.vue) i przy pomieszczeniu (Checklista.vue, Grzegorz 04/12/2026).
     Atrybuty (slot="end", data-punkt albo data-pomieszczenie) idą na przycisk – po nich strona inspekcji wie, czyje jest zdjęcie (wyborZdjec.js).
     Przycisk zawsze tej samej szerokości: aparat w tym samym miejscu, obok miejsce na liczbę dwucyfrową (odstęp cyfrowy U+2007, Grzegorz 04/12/2026); są zdjęcia = zielona obwódka (data-dodane).
     liczba = ile zdjęć już jest; tytul = nazwa punktu w okienku; „Przejrzyj dodane” przełącza przeglad (v-model:przeglad). -->
<template>
  <ion-button ref="aparat" data-ui="kwadrat" fill="outline" :data-dodane="liczba ? '' : undefined" :disabled="zajety" :aria-label="T('Zdjęcie: ', 'Photo: ') + tytul + (liczba > 0 ? ' (' + liczba + ')' : '')" @click="okno">
    <ion-icon slot="start" :icon="camera" aria-hidden="true"></ion-icon>{{ String(liczba || '').padEnd(2, '\u2007') }}
  </ion-button>
</template>

<script setup>
import { IonButton, IonIcon } from '@ionic/vue';
import { ref } from 'vue';
import { camera } from 'ionicons/icons';
import { wybierzZdjecia } from './wyborZdjec.js';
const props = defineProps({ liczba: { type: Number, default: 0 }, tytul: { type: String, default: '' }, przeglad: Boolean, T: { type: Function, default: (pl) => pl } });
const emit = defineEmits(['update:przeglad']);
const aparat = ref(null), zajety = ref(false);
async function okno() {
  const T = props.T;
  const co = await window.OESTOkna.wybor({ tytul: props.tytul, opcje: [
    { tekst: T('Z galerii', 'From gallery'), wartosc: 'galeria' },
    { tekst: T('Zrób zdjęcie', 'Take photo'), wartosc: 'aparat' },
    { tekst: T('Przejrzyj dodane', 'Review added') + ' (' + props.liczba + ')', wartosc: 'przeglad' }] });
  if (co === 'przeglad') { emit('update:przeglad', !props.przeglad); return; }
  if (!co || zajety.value) return;
  zajety.value = true;
  try { await wybierzZdjecia(aparat.value.$el, co, T); } catch (blad) { /* błąd pokazuje strona (zdarzenie oest:blad-zdjec) */ } finally { zajety.value = false; }
}
</script>
