<template>
  <KafelZdjecia ref="przycisk" :disabled="zajety" :ikona="formularz ? ikony.formularz : tryb === 'aparat' ? ikony.aparat : ikony.galeria" @click="klik"><slot>{{ tryb === 'aparat' ? T('Zrób zdjęcie', 'Take photo') : T('Z galerii', 'From gallery') }}</slot></KafelZdjecia>
</template>
<script setup>
import { ref } from 'vue';
import KafelZdjecia from './KafelZdjecia.vue';
import { wybierzZdjecia } from './wyborZdjec.js';
const ikony = {"galeria":"data:image/svg+xml,%3Csvg%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%3E%3Crect%20class%3D%22ionicon-fill-none%20ionicon-stroke-width%22%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2216%22%20rx%3D%222%22%2F%3E%3Cpath%20class%3D%22ionicon-fill-none%20ionicon-stroke-width%22%20d%3D%22M3%2016l5-5%204%204%203-3%206%206%22%2F%3E%3C%2Fsvg%3E","aparat":"data:image/svg+xml,%3Csvg%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%3E%3Cpath%20class%3D%22ionicon-fill-none%20ionicon-stroke-width%22%20d%3D%22M3%208h4l2-3h6l2%203h4v11H3z%22%2F%3E%3Ccircle%20class%3D%22ionicon-fill-none%20ionicon-stroke-width%22%20cx%3D%2212%22%20cy%3D%2213%22%20r%3D%224%22%2F%3E%3C%2Fsvg%3E","formularz":"data:image/svg+xml,%3Csvg%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20aria-hidden%3D%22true%22%3E%3Crect%20class%3D%22ionicon-fill-none%20ionicon-stroke-width%22%20x%3D%225%22%20y%3D%224%22%20width%3D%2214%22%20height%3D%2217%22%20rx%3D%222%22%2F%3E%3Cpath%20class%3D%22ionicon-fill-none%20ionicon-stroke-width%22%20d%3D%22M9%204V3h6v1M8.5%2010l1.5%201.5%202.5-3M8.5%2016l1.5%201.5%202.5-3M14.5%2010h1.5M14.5%2016h1.5%22%2F%3E%3C%2Fsvg%3E"};
const props = defineProps({ formularz: Boolean, tryb: { type: String, default: 'aparat' }, T: { type: Function, default: (pl) => pl } });
const emit = defineEmits(['zdjecia', 'blad']);
const przycisk = ref(null), zajety = ref(false);
// Kafelek Formularz (Grzegorz 25.11.2026): małe okienko – podgląd formularza, z galerii, zdjęcie formularza (wspólne okienko wyboru OESTOkna.wybor)
async function klik() {
  if (!props.formularz) return dodaj(props.tryb);
  const data = await window.OESTOkna.wybor({ tytul: props.T('Formularz', 'Form'), opcje: [
    { tekst: props.T('Podgląd formularza', 'Form preview'), wartosc: 'podglad' },
    { tekst: props.T('Dodaj z galerii', 'Add from gallery'), wartosc: 'galeria' },
    { tekst: props.T('Zdjęcie formularza', 'Form photo'), wartosc: 'aparat' }] });
  if (data === 'podglad') przycisk.value.$el.dispatchEvent(new CustomEvent('oest:podglad-formularza', { bubbles: true }));
  else if (data) dodaj(data);
}
async function dodaj(tryb) {
  if (zajety.value) return;
  zajety.value = true;
  try { const lista = await wybierzZdjecia(przycisk.value.$el, tryb, props.T); if (lista) emit('zdjecia', lista); }
  catch (blad) { emit('blad', blad); }
  finally { zajety.value = false; }
}
</script>
