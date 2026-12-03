<!-- Wiersz pod klockiem nagłówka inspekcji (Grzegorz 30/11/2026). W Reactive go nie ma – Stan, części, kosztorys, Odłóż to ostatni wiersz zakładki Zlecenie (Grzegorz 02/12/2026).
     Stuknięcie w sam klocek nagłówka nic nie robi; to, co otwierał, jest tu: z lewej treść (slot, np. etap inspekcji), z prawej kwadraciki (slot „przyciski”: ⚙, ⋮).
     Termin i licznik OK są tylko w klocku – tu ich nie ma. Wygląd jak drugi wiersz nagłówka karty (data-ui="naglowek wiersz", szkielet.css). -->
<template>
  <ion-item data-ui="naglowek wiersz" lines="full">
    <ion-grid data-ui="iright" class="ion-no-padding"><ion-row class="ion-align-items-center">
      <ion-col><slot></slot></ion-col>
      <ion-col size="auto"><slot name="przyciski"></slot></ion-col>
    </ion-row></ion-grid>
  </ion-item>
</template>

<script setup>
import { IonItem, IonGrid, IonRow, IonCol } from '@ionic/vue';
</script>
