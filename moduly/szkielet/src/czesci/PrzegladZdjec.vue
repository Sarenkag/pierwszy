<!-- Miniatury zdjęć punktu (po „Przejrzyj dodane” w aparacie AparatPunktu albo „Podgląd zdjęć” przy pytaniu): Usuń (pyta Tak/Nie), a gdy edycja – Edytuj.
     × i ✏️ obok siebie w niskim pasku pod zdjęciem (Grzegorz 04/12/2026: pasek zajmował drugie tyle co zdjęcie). Jeden klocek dla pytania i pomieszczenia.
     zdjecia: [{ i, url, alt }]; zdarzenie zdjecie('usun'|'edytuj', i). -->
<template>
  <ion-grid>
    <ion-row>
      <ion-col v-for="z in zdjecia" :key="z.i" size="4">
        <MiniaturaInspekcji :src="z.url" :alt="z.alt" zwarta>
          <ion-buttons class="ion-justify-content-center">
            <ion-button size="small" fill="clear" color="danger" :aria-label="T('Usuń zdjęcie', 'Delete photo')" @click="usun(z)">×</ion-button>
            <ion-button v-if="edycja" size="small" fill="clear" :aria-label="T('Edytuj zdjęcie', 'Edit photo')" @click="emit('zdjecie', 'edytuj', z.i)">✏️</ion-button>
          </ion-buttons>
        </MiniaturaInspekcji>
      </ion-col>
    </ion-row>
  </ion-grid>
</template>

<script setup>
import { IonGrid, IonRow, IonCol, IonButtons, IonButton } from '@ionic/vue';
import MiniaturaInspekcji from './MiniaturaInspekcji.vue';
import { czyUsunacZdjecie } from './wyborZdjec.js';
const props = defineProps({ zdjecia: { type: Array, default: () => [] }, edycja: Boolean, T: { type: Function, default: (pl) => pl } });
const emit = defineEmits(['zdjecie']);
// numer zdjęcia może się zmienić, gdy okno pytania jest otwarte (doszło inne zdjęcie) – po „Tak” szukamy tego samego zdjęcia po adresie
async function usun(z) {
  if (!(await czyUsunacZdjecie(props.T))) return;
  const lista = props.zdjecia, teraz = lista.find(x => x.i === z.i && x.url === z.url) || lista.find(x => x.url === z.url);
  if (teraz) emit('zdjecie', 'usun', teraz.i);
}
</script>
