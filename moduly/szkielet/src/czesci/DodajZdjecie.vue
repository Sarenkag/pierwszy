<template>
  <KafelZdjecia ref="przycisk" :disabled="zajety" :ikona="formularz ? ikony.formularz : tryb === 'aparat' ? ikony.aparat : ikony.galeria" @click="klik"><slot>{{ tryb === 'aparat' ? T('Zrób zdjęcie', 'Take photo') : T('Z galerii', 'From gallery') }}</slot></KafelZdjecia>
</template>
<script setup>
import { ref } from 'vue';
import KafelZdjecia from './KafelZdjecia.vue';
import { wybierzZdjecia } from './wyborZdjec.js';
import { imagesOutline, cameraOutline, clipboardOutline } from 'ionicons/icons';
const ikony = { galeria: imagesOutline, aparat: cameraOutline, formularz: clipboardOutline };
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
