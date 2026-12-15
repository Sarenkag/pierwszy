<!-- Google Drive i kopia ustawień. Dane i reguły: OESTSettingsUI.kopia* (app/www/settings-ui.js) – tu tylko komponenty Ionic. -->
<template>
  <div class="ion-padding">
    <component :is="Polaczenie" :T="T" :wersja="wersja" rodzaj="drive" :licznik="odswiez" @wynik="wynik = $event"></component>
    <ion-card>
      <ion-list-header>{{ T('Co trafia na Dysk', 'What is stored on Drive') }}</ion-list-header>
      <ion-item><ion-label class="ion-text-wrap">{{ T('Raporty: Word + PDF + dane inspekcji w OEST Raporty / budynek / rodzaj. Ponowna wysyłka nadpisuje wszystkie trzy pliki. Przywracanie: Moje raporty.', 'Reports: Word + PDF + inspection data in OEST Raporty / building / type. Sending again overwrites all three files. Restore in My reports.') }}</ion-label></ion-item>
      <ion-item><ion-label class="ion-text-wrap">{{ T('Zdjęcia: folder OEST Zdjęcia. Niewysłane i używane w inspekcjach pozostają chronione na telefonie. Po przekroczeniu limitu Dysku usuwane są najstarsze zdjęcia.', 'Photos: OEST Zdjęcia folder. Photos not yet uploaded or used in inspections remain protected on the phone. Over the Drive limit, the oldest photos are removed.') }}</ion-label></ion-item>
      <ion-item><ion-label class="ion-text-wrap">{{ T('Kopia ustawień: profil, kontakty, grafik i preferencje w wybranym poniżej folderze kopii.', 'Settings backup: profile, contacts, shifts and preferences in the backup folder selected below.') }}</ion-label></ion-item>
      <ion-button fill="clear" href="#settings/my-reports">{{ T('Moje raporty', 'My reports') }}</ion-button>
    </ion-card>
    <ion-button expand="block" href="#settings/drive/photos">{{ T('Zdjęcia na Dysku', 'Photos on Drive') }}</ion-button>
    <ion-button expand="block" href="#settings/drive/folder">{{ T('Folder backupu', 'Backup folder') }}</ion-button>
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
    <ion-note>{{ T('Pełna historia i raporty inspekcji należą do modułu inspekcji. Ten ekran odtwarza tylko ustawienia, nie udaje pełnego odzyskania aplikacji.', 'Inspection history and reports belong to the inspection module. This screen restores settings only, not the entire application.') }}</ion-note>
    <ion-note v-if="wynik" role="status" aria-live="polite" :color="wynik.blad ? 'danger' : 'success'">{{ wynik.tekst }}</ion-note>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { IonCard, IonListHeader, IonItem, IonLabel, IonNote, IonButton } from '@ionic/vue';
import Polaczenie from '../czesci/Polaczenie.vue';
defineProps({ T: Function, wersja: Number });
const S = window.OESTSettingsUI;
const odswiez = ref(0);
const podglad = ref('');
const wynik = ref(null);
async function pokaz(p) { const w = await p; odswiez.value++; if (w) wynik.value = w; return w; } // akcja mogła połączyć Drive albo unieważnić sesję – karta połączenia pokazuje stan na nowo
async function otworz() { const w = await S.kopiaWybierz(); if (!w) return; podglad.value = w.blad ? '' : w.podglad; wynik.value = w.blad ? w : null; }
async function odtworz() { const w = await pokaz(S.kopiaOdtworz()); if (w && w.odtworzono) podglad.value = ''; }
</script>
