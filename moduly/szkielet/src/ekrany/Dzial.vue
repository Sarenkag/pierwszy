<!-- Dział z podkafelkami (Grzegorz 07/12/2026): kafelek „Power trace” z ekranu głównego otwiera dział z podkafelkami „Plan Tower B”
     i „Power trace” (w budowie). Nazwa działu i Wstecz pochodzą ze wspólnej ramy i mapy ekranów.
     Lista: OESTHome.dzial(trasa) (app/www/home.js); wygląd: ten sam klocek co menu główne (MenuGlowne → Kafelki → Kafel). -->
<template>
  <MenuGlowne :kafelki="d"></MenuGlowne>
</template>

<script setup>
import { computed } from 'vue';
import MenuGlowne from '../czesci/MenuGlowne.vue';
const props = defineProps({ T: Function, wersja: Number });
const trasa = window.OESTEkrany.trasa();
const d = computed(() => (props.wersja, window.OESTHome.dzial(trasa)));
</script>
