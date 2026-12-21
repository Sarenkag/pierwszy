<!-- Google Drive. Dane i reguły: OESTSettingsUI (app/www/settings-ui.js) – tu tylko komponenty Ionic. -->
<template>
  <div class="ion-padding oest-ekran">
    <component :is="Polaczenie" :T="T" :wersja="wersja" rodzaj="drive" :licznik="odswiez" @wynik="wynik = $event"></component>
    <ion-card>
      <ion-list-header>{{ T('Co trafia na Dysk', 'What is stored on Drive') }}</ion-list-header>
      <ion-item><ion-label class="ion-text-wrap">{{ T('Raporty: Word + PDF + dane inspekcji w Smart Managed Solutions / OEST App / Inspekcje (lub Reactive) / budynek / rodzaj. Ponowna wysyłka nadpisuje wszystkie trzy pliki. Przywracanie: Moje raporty.', 'Reports: Word + PDF + inspection data in Smart Managed Solutions / OEST App / Inspekcje (or Reactive) / building / type. Sending again overwrites all three files. Restore in My reports.') }}</ion-label></ion-item>
      <ion-item><ion-label class="ion-text-wrap">{{ T('Zdjęcia: folder Smart Managed Solutions / OEST App / Zdjęcia. Niewysłane i używane w inspekcjach pozostają chronione na telefonie. Zdjęcia zostają na Dysku bez limitu czasu.', 'Photos: Smart Managed Solutions / OEST App / Zdjęcia folder. Photos not yet uploaded or used in inspections remain protected on the phone. Photos stay on Drive with no time limit.') }}</ion-label></ion-item>
      <ion-item><ion-label class="ion-text-wrap">{{ T('Kopia ustawień: profil, kontakty, grafik i preferencje w folderze Smart Managed Solutions / OEST App / Backup albo w wybranym poniżej.', 'Settings backup: profile, contacts, shifts and preferences in Smart Managed Solutions / OEST App / Backup or in the folder selected below.') }}</ion-label></ion-item>
      <ion-button fill="clear" href="#settings/my-reports">{{ T('Moje raporty', 'My reports') }}</ion-button>
    </ion-card>
    <ion-button expand="block" href="#settings/drive/photos">{{ T('Zdjęcia na Dysku', 'Photos on Drive') }}</ion-button>
    <ion-button expand="block" href="#settings/drive/folder">{{ T('Folder backupu', 'Backup folder') }}</ion-button>
    <ion-button expand="block" href="#settings/drive/copy">{{ T('Kopia ustawień', 'Settings backup') }}</ion-button>
    <ion-button expand="block" href="#settings/drive/reports">{{ T('Odtwórz raporty', 'Restore reports') }}</ion-button>
    <ion-note>{{ T('Pełna historia i raporty inspekcji należą do modułu inspekcji. Ten ekran odtwarza tylko ustawienia, nie udaje pełnego odzyskania aplikacji.', 'Inspection history and reports belong to the inspection module. This screen restores settings only, not the entire application.') }}</ion-note>
    <ion-note v-if="wynik" role="status" aria-live="polite" :color="wynik.blad ? 'danger' : 'success'">{{ wynik.tekst }}</ion-note>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { IonCard, IonListHeader, IonItem, IonLabel, IonNote, IonButton } from '@ionic/vue';
import Polaczenie from '../czesci/Polaczenie.vue';
defineProps({ T: Function, wersja: Number });
const odswiez = ref(0);
const wynik = ref(null);
</script>
