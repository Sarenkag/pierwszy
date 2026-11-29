<!-- Klocek 3 górnego paska: jeden przycisk języka (Grzegorz 29/11/2026: „PL/EN jako jeden przycisk”, żeby tytuł zmieścił się przy dużej czcionce) –
     pokazuje bieżący język, stuknięcie przełącza na drugi. -->
<template>
  <div class="oest-jezyk" role="group" :aria-label="T('Język', 'Language')">
    <ion-button fill="solid" :aria-label="T('Zmień język na angielski', 'Switch language to Polish')" @click="emit('zmien')">{{ jezyk.toUpperCase() }}</ion-button>
  </div>
</template>

<script setup>
import { IonButton } from '@ionic/vue';
defineProps({ jezyk: String, T: Function });
const emit = defineEmits(['zmien']);
</script>
