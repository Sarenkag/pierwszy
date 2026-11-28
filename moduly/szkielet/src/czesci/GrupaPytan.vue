<!-- Grupa pytań = karta (pomieszczenie / grupa kranów; układ pytań, wariant B – Grzegorz 25.11.2026, „tak” 28.11.2026).
     Nagłówek: nazwa, budynek · piętro, licznik („4/4 OK” albo „N nie OK”); stuknięcie w nagłówek zwija kartę do nagłówka.
     Na start rozwinięta tylko wtedy, gdy strona tak poda (✗, zdjęcie albo notatka w grupie); potem zwija tylko człowiek – nic samo nie skacze.
     Bez nazwy (lista bez grup) – same pytania, bez karty. W slocie: klocki Pytanie i uwaga do pomieszczenia. -->
<template>
  <ion-card v-if="nazwa" data-ui="grupa">
    <ion-item button lines="none" :detail="false" :aria-expanded="otwarta" @click="otwarta = !otwarta">
      <ion-label class="ion-text-wrap"><h2>{{ nazwa }}</h2><p v-if="miejsce">{{ miejsce }}</p></ion-label>
      <ion-badge slot="end" :color="licznik.zle ? 'danger' : 'success'">{{ licznik.tekst }}</ion-badge>
      <ion-icon slot="end" :icon="otwarta ? chevronUp : chevronDown" aria-hidden="true"></ion-icon>
    </ion-item>
    <div v-show="otwarta"><slot /></div>
  </ion-card>
  <div v-else><slot /></div>
</template>

<script setup>
import { IonCard, IonItem, IonLabel, IonBadge, IonIcon } from '@ionic/vue';
import { ref, computed } from 'vue';
import { chevronDown, chevronUp } from 'ionicons/icons';
import { licznikGrupy } from './pytania.js';
const props = defineProps({ nazwa: String, miejsce: String, pytania: { type: Array, default: () => [] }, rozwinieta: Boolean, T: { type: Function, default: (pl) => pl } });
const otwarta = ref(!!props.rozwinieta);
const licznik = computed(() => licznikGrupy(props.pytania, props.T));
</script>
