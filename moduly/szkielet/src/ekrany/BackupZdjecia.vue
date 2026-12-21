<!-- Zdjęcia na Dysku. Dane i reguły: OESTSettingsUI.zdjeciaDyskDane()/zdjeciaDyskZapisz (app/www/settings-ui.js) – tu tylko komponenty Ionic. -->
<template>
  <div class="ion-padding oest-ekran">
    <ion-card v-if="zd">
      <ion-list-header>{{ T('Zdjęcia na Dysku', 'Photos on Drive') }}</ion-list-header>
      <ion-item><ion-checkbox id="zdWifi" label-placement="end" :checked="zd.wifiOnly" @ionChange="zd.wifiOnly = $event.detail.checked">{{ T('Wysyłaj automatycznie tylko przez Wi-Fi', 'Upload automatically only over Wi-Fi') }}</ion-checkbox></ion-item>
      <ion-button expand="block" @click="wynik = S.zdjeciaDyskZapisz(zd)">{{ T('Zapisz ustawienia zdjęć na Dysku', 'Save Drive photo settings') }}</ion-button>
    </ion-card>
    <ion-note v-if="wynik" role="status" aria-live="polite" :color="wynik.blad ? 'danger' : 'success'">{{ wynik.tekst }}</ion-note>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { IonCard, IonListHeader, IonItem, IonCheckbox, IonButton, IonNote } from '@ionic/vue';
defineProps({ T: Function, wersja: Number });
const S = window.OESTSettingsUI;
const zd = ref(S.zdjeciaDyskDane());
const wynik = ref(null);
</script>