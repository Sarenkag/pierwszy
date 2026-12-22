<!-- Linia stanu (Grzegorz 25.11.2026): Wi-Fi, HDD, licznik folderu zdjęć. Osobny klocek, NIE część stałego headera. -->
<template>
  <!-- przyciski dla czytnika ekranu i klawiatury (przegląd 07/12/2026, 3.11) -->
  <div class="oest-lampki">
    <Lampka :stan="d.siec.stan" :tekst="d.siec.tekst" role="button" tabindex="0" @click="emit('okno', 'net')" @keydown.enter="emit('okno', 'net')"></Lampka>
    <Lampka :stan="d.dysk.stan" :tekst="d.dysk.tekst" role="button" tabindex="0" @click="emit('okno', 'drive')" @keydown.enter="emit('okno', 'drive')"></Lampka>
    <ion-chip :color="KOL[d.zdjecia.poziom]" data-nav="zdjecia" role="button" tabindex="0" @keydown.enter="$event.target.click()" :aria-label="T('Folder zdjęć OEST', 'OEST photo folder')">
      <ion-icon v-if="d.zdjecia.poziom === 'full'" :icon="warningOutline" aria-hidden="true"></ion-icon><ion-label>{{ d.zdjecia.tekst }}</ion-label>
    </ion-chip>
  </div>
</template>

<script setup>
import { IonChip, IonIcon, IonLabel } from '@ionic/vue';
import { warningOutline } from 'ionicons/icons';
import Lampka from './Lampka.vue';
defineProps({ d: Object, T: Function });
const emit = defineEmits(['okno']);
const KOL = { ok: 'success', mid: 'warning', hi: 'danger', full: 'danger' };
</script>
