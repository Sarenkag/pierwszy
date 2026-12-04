<template>
  <ion-card>
    <ion-img :src="src" :alt="alt" />
    <ion-card-content :class="{ 'ion-no-padding': zwarta }"><slot /></ion-card-content>
  </ion-card>
</template>
<script setup>
import { IonCard, IonCardContent, IonImg } from '@ionic/vue';
defineProps({ src: String, alt: { type: String, default: '' }, zwarta: Boolean }); // zwarta: pasek pod zdjęciem bez marginesów (podgląd zdjęć punktu)
</script>
