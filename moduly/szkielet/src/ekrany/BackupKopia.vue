<!-- Kopia ustawień. Dane i akcje: OESTSettingsUI.kopia* (app/www/settings-ui.js) – tu tylko komponenty Ionic. -->
<template>
  <div class="ion-padding oest-ekran">
    <ion-card>
      <ion-list-header>{{ T('Kopia ustawień', 'Settings backup') }}</ion-list-header>
      <ion-item lines="none">
        <ion-note>{{ T('Profil, kontakty, grafik i preferencje. Bez tokenów Google i sekretów inspekcji. Plik zawiera dane osobowe i podpis — przechowuj go prywatnie.', 'Profile, contacts, shifts and preferences. No Google tokens or inspection secrets. The file contains personal data and signature — keep it private.') }}</ion-note>
      </ion-item>
      <ion-button expand="block" fill="outline" @click="pokaz(S.kopiaPobierz())">{{ T('Pobierz kopię ustawień JSON', 'Download settings JSON') }}</ion-button>
      <ion-button expand="block" fill="outline" @click="pokaz(S.kopiaDysk())">{{ T('Zapisz ustawienia na Google Drive', 'Back up settings to Google Drive') }}</ion-button>
      <ion-button expand="block" fill="outline" @click="otworz">{{ T('Otwórz kopię do sprawdzenia', 'Open a backup for preview') }}</ion-button>
      <ion-item v-if="podglad" lines="none">
        <ion-label>{{ podglad }}</ion-label>
      </ion-item>
      <ion-button v-if="podglad" expand="block" @click="odtworz">{{ T('Zastąp moje ustawienia tą kopią', 'Replace my settings with this backup') }}</ion-button>
    </ion-card>
    <ion-note v-if="wynik" role="status" aria-live="polite" :color="wynik.blad ? 'danger' : 'success'">{{ wynik.tekst }}</ion-note>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { IonCard, IonListHeader, IonItem, IonLabel, IonNote, IonButton } from '@ionic/vue';
defineProps({ T: Function, wersja: Number });
const S = window.OESTSettingsUI;
const podglad = ref('');
const wynik = ref(null);
async function pokaz(p) { const w = await p; if (w) wynik.value = w; return w; }
async function otworz() { const w = await S.kopiaWybierz(); if (!w) return; podglad.value = w.blad ? '' : w.podglad; wynik.value = w.blad ? w : null; }
async function odtworz() { const w = await pokaz(S.kopiaOdtworz()); if (w && w.odtworzono) podglad.value = ''; }
</script>