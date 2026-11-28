<!-- Opis zdjęcia (Grzegorz 28/11/2026): klocek obok czatu w Ustawienia → AI. Zdjęcie + tytuł zlecenia → Gemma opisuje krokami
     (przedmiot, opis, usterki przedmiotu, usterki otoczenia) i na końcu podsumowanie. Logika i prompt: OESTModel.opiszZdjecie() (moduly/model);
     zdjęcie: DodajZdjecie (aparat / galeria), base64: OESTNarzedzia.blobB64 – tu tylko komponenty Ionic. -->
<template>
  <div class="ion-padding">
    <ion-card v-if="!gotowy">
      <ion-item lines="none">
        <ion-note>{{ T('Model nie jest gotowy. Ustawienia → OCR i modele AI: plik w folderze Modele i zgoda „Zezwól”.', 'The model is not ready. Settings → OCR & AI models: file in the Modele folder and “Allow”.') }}</ion-note>
      </ion-item>
    </ion-card>
    <ion-card>
      <ion-grid>
        <ion-row>
          <ion-col size="6"><DodajZdjecie tryb="aparat" :T="T" @zdjecia="wybrane" @blad="e => komunikat = blad(e)" /></ion-col>
          <ion-col size="6"><DodajZdjecie tryb="galeria" :T="T" @zdjecia="wybrane" @blad="e => komunikat = blad(e)" /></ion-col>
        </ion-row>
      </ion-grid>
      <ion-img v-if="podglad" :src="podglad" :alt="T('Zdjęcie do opisu', 'Photo to describe')"></ion-img>
      <ion-item>
        <ion-input :label="T('Tytuł zlecenia', 'Job title')" label-placement="stacked" :value="tytul" :disabled="pisze"
          :placeholder="T('np. cieknący prysznic', 'e.g. leaking shower')" @ionInput="tytul = $event.detail.value"></ion-input>
      </ion-item>
      <ion-button expand="block" :disabled="pisze || !plik || !String(tytul || '').trim()" @click="opisz">{{ T('Opisz', 'Describe') }}</ion-button>
    </ion-card>
    <ion-item v-if="pisze" lines="none">
      <ion-note>{{ T('Gemma ogląda zdjęcie… (może potrwać do ~1 min)', 'Gemma is looking at the photo… (may take up to ~1 min)') }}</ion-note>
    </ion-item>
    <ion-item v-if="komunikat" lines="none">
      <ion-note>{{ komunikat }}</ion-note>
    </ion-item>
    <ion-card v-if="wynik">
      <ion-item lines="none">
        <ion-label class="ion-text-wrap">
          <p>Gemma</p>
          <h3 v-for="(l, j) in wynik.split('\n')" :key="j">{{ l || ' ' }}</h3>
        </ion-label>
      </ion-item>
      <ion-item lines="none">
        <ion-button fill="clear" size="small" @click="kopiuj">{{ T('Kopiuj', 'Copy') }}</ion-button>
      </ion-item>
    </ion-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { IonCard, IonItem, IonLabel, IonNote, IonInput, IonButton, IonImg, IonGrid, IonRow, IonCol } from '@ionic/vue';
import DodajZdjecie from '../czesci/DodajZdjecie.vue';
const props = defineProps({ T: Function, wersja: Number });
const M = window.OESTModel, N = window.OESTNarzedzia;
const plik = ref(null), podglad = ref(''), tytul = ref(''), wynik = ref(''), pisze = ref(false), komunikat = ref(''), gotowy = ref(true);
let zywy = true;
const blad = e => (window.OESTBledy ? window.OESTBledy.text(e) : e.message);
function wybrane(lista) {
  if (!lista || !lista.length) return;
  if (podglad.value) URL.revokeObjectURL(podglad.value);
  plik.value = lista[0]; podglad.value = URL.createObjectURL(lista[0]); wynik.value = ''; komunikat.value = '';
}
async function opisz() {
  if (pisze.value || !plik.value) return;
  komunikat.value = ''; wynik.value = ''; pisze.value = true;
  try { const out = await M.opiszZdjecie(tytul.value, await N.blobB64(plik.value)); if (zywy) wynik.value = out; } catch (e) { if (zywy) komunikat.value = blad(e); }
  if (zywy) pisze.value = false;
}
async function kopiuj() { try { await N.kopiuj(wynik.value); komunikat.value = props.T('Skopiowano.', 'Copied.'); } catch (e) { komunikat.value = blad(e); } }
onMounted(() => { if (M) M.ready().then(r => { if (zywy) gotowy.value = r; }); });
onUnmounted(() => { zywy = false; if (podglad.value) URL.revokeObjectURL(podglad.value); });
</script>
