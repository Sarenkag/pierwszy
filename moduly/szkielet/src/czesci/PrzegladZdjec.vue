<!-- Miniatury zdjęć punktu (po „Przejrzyj dodane” w aparacie AparatPunktu): Usuń, a gdy edycja – Edytuj. Jeden klocek dla pytania i pomieszczenia.
     zdjecia: [{ i, url, alt }]; zdarzenie zdjecie('usun'|'edytuj', i). -->
<template>
  <ion-grid>
    <ion-row>
      <ion-col v-for="z in zdjecia" :key="z.i" size="4">
        <MiniaturaInspekcji :src="z.url" :alt="z.alt">
          <ion-button size="small" fill="clear" color="danger" :aria-label="T('Usuń zdjęcie', 'Delete photo')" @click="emit('zdjecie', 'usun', z.i)">×</ion-button>
          <ion-button v-if="edycja" size="small" fill="clear" :aria-label="T('Edytuj zdjęcie', 'Edit photo')" @click="emit('zdjecie', 'edytuj', z.i)">✏️</ion-button>
        </MiniaturaInspekcji>
      </ion-col>
    </ion-row>
  </ion-grid>
</template>

<script setup>
import { IonGrid, IonRow, IonCol, IonButton } from '@ionic/vue';
import MiniaturaInspekcji from './MiniaturaInspekcji.vue';
defineProps({ zdjecia: { type: Array, default: () => [] }, edycja: Boolean, T: { type: Function, default: (pl) => pl } });
const emit = defineEmits(['zdjecie']);
</script>
