<!-- Jedno pytanie = jeden wiersz (układ pytań, wariant B – Grzegorz 25.11.2026, „tak” 28.11.2026). Checklisty i Flushing.
     Nazwa w pierwszej linijce na całą szerokość (Grzegorz 01/12/2026: nazwa łamała się w środku słów, „Groun / d”); pod nią
     przełącznik ✓ ✗ – (ikonki jak na obrazku B, Grzegorz 28/11/2026:
     Yes/TAK = ✓, No/NIE = ✗, N/A = –; słowa z rodzaju inspekcji zostają w etykiecie i w raporcie), aparat z licznikiem zdjęć i notatka
     jako kwadraciki (data-ui="kwadrat" – ten sam wygląd co ⚙ ⋮ i kalendarz w karcie inspekcji; zawsze wprost w ion-item ze slot="end",
     nie w ion-buttons – ion-buttons zmienia wygląd przycisku i kwadraciki wyglądały różnie, Grzegorz 28/11/2026).
     Aparat: wspólne okienko wyboru (OESTOkna.wybor) – Z galerii / Zrób zdjęcie / Przejrzyj dodane (N). Zdjęcie idzie wspólnym wyborem zdjęć
     (wyborZdjec.js) z data-punkt = numer pytania; zapis i podpis w raporcie robi strona inspekcji.
     p: { i, tekst, stan, etykieta, przyciski, sugestia, poprzednio, powody: [{ id, tekst, wybrany }], zdjecia: [{ i, url, alt }], edycja,
          notatka: { tekst, podpowiedz, zawsze, odczyt } }
     Zdarzenia: odpowiedz(stan), powod(id), notatka(tekst), zdjecie('usun'|'edytuj', nr zdjęcia); błąd zdjęcia – zdarzenie oest:blad-zdjec. -->
<template>
  <div>
    <ion-item data-ui="pytanie" lines="none">
      <ion-label class="ion-text-wrap" :color="klasa === 'ok' ? undefined : KOLOR_ODPOWIEDZI[klasa]">
        <ion-badge v-if="p.sugestia" color="danger">{{ p.sugestia }}</ion-badge> {{ p.tekst }}
        <p v-if="p.poprzednio"><ion-text color="danger">{{ p.poprzednio }}</ion-text></p>
      </ion-label>
    </ion-item>
    <ion-item lines="full">
      <ion-buttons slot="end" data-ui="odpowiedzi" :aria-label="p.etykieta">
        <ion-button v-for="b in p.przyciski" :key="b.stan" size="small" :fill="p.stan === b.stan ? 'solid' : 'clear'" :color="p.stan === b.stan ? KOLOR_ODPOWIEDZI[b.klasa] : 'medium'"
          :aria-label="b.etykieta || b.tekst" :aria-pressed="p.stan === b.stan" @click="emit('odpowiedz', b.stan)"><ion-icon slot="icon-only" :icon="IKONA_ODPOWIEDZI[b.klasa]" aria-hidden="true"></ion-icon></ion-button>
      </ion-buttons>
      <ion-button slot="end" ref="aparat" data-ui="kwadrat" fill="outline" :data-punkt="p.i" :disabled="zajety" :aria-label="T('Zdjęcie: ', 'Photo: ') + p.tekst" @click="okno">
        <ion-icon :slot="p.zdjecia.length ? 'start' : 'icon-only'" :icon="camera" aria-hidden="true"></ion-icon>{{ p.zdjecia.length || '' }}
      </ion-button>
      <ion-button slot="end" data-ui="kwadrat" fill="outline" :color="widacNotatke ? 'primary' : undefined" :aria-label="T('Notatka: ', 'Note: ') + p.tekst" :aria-expanded="widacNotatke" @click="notatka">
        <ion-icon slot="icon-only" :icon="documentText" aria-hidden="true"></ion-icon>
      </ion-button>
    </ion-item>
    <ion-item v-for="r in p.powody" :key="r.id" lines="none"><ion-checkbox :checked="r.wybrany" @ionChange="emit('powod', r.id)">{{ r.tekst }}</ion-checkbox></ion-item>
    <ion-item v-if="widacNotatke">
      <ion-input ref="pole" type="text" :value="p.notatka.tekst" :placeholder="p.notatka.podpowiedz" :inputmode="p.notatka.odczyt ? 'decimal' : undefined"
        :aria-label="T('Notatka: ', 'Note: ') + p.tekst" @ionInput="e => { wpis = e.detail.value; emit('notatka', wpis); }"></ion-input>
    </ion-item>
    <ion-grid v-if="przeglad && p.zdjecia.length">
      <ion-row>
        <ion-col v-for="z in p.zdjecia" :key="z.i" size="4">
          <MiniaturaInspekcji :src="z.url" :alt="z.alt">
            <ion-button size="small" fill="clear" color="danger" :aria-label="T('Usuń zdjęcie', 'Delete photo')" @click="emit('zdjecie', 'usun', z.i)">×</ion-button>
            <ion-button v-if="p.edycja" size="small" fill="clear" :aria-label="T('Edytuj zdjęcie', 'Edit photo')" @click="emit('zdjecie', 'edytuj', z.i)">✏️</ion-button>
          </MiniaturaInspekcji>
        </ion-col>
      </ion-row>
    </ion-grid>
  </div>
</template>

<script setup>
import { IonItem, IonLabel, IonBadge, IonText, IonButtons, IonButton, IonIcon, IonCheckbox, IonInput, IonGrid, IonRow, IonCol } from '@ionic/vue';
import { ref, computed, watch, nextTick } from 'vue';
import { camera, documentText } from 'ionicons/icons';
import MiniaturaInspekcji from './MiniaturaInspekcji.vue';
import { wybierzZdjecia } from './wyborZdjec.js';
import { klasaOdpowiedzi, KOLOR_ODPOWIEDZI, IKONA_ODPOWIEDZI } from './pytania.js';
const props = defineProps({ p: Object, T: { type: Function, default: (pl) => pl } });
const emit = defineEmits(['odpowiedz', 'powod', 'notatka', 'zdjecie']);
const aparat = ref(null), pole = ref(null), zajety = ref(false), przeglad = ref(false), otwarta = ref(false);
const klasa = computed(() => klasaOdpowiedzi(props.p));
// wpis = tekst wpisany tutaj (strona nie odświeża widoku przy każdej literze); nowa notatka ze strony (np. szkic) go zastępuje
const wpis = ref(null);
watch(() => props.p.notatka.tekst, () => { wpis.value = null; });
const tekst = computed(() => wpis.value != null ? wpis.value : props.p.notatka.tekst);
const widacNotatke = computed(() => !!(props.p.notatka.zawsze || tekst.value || otwarta.value));
// ikonka notatki: otwiera pole (kursor w nim); puste pole zamyka drugim stuknięciem
async function notatka() {
  if (widacNotatke.value && !tekst.value && !props.p.notatka.zawsze) { otwarta.value = false; return; }
  otwarta.value = true; await nextTick(); if (pole.value) pole.value.$el.setFocus();
}
async function okno() {
  const n = props.p.zdjecia.length, T = props.T;
  const co = await window.OESTOkna.wybor({ tytul: props.p.tekst, opcje: [
    { tekst: T('Z galerii', 'From gallery'), wartosc: 'galeria' },
    { tekst: T('Zrób zdjęcie', 'Take photo'), wartosc: 'aparat' },
    { tekst: T('Przejrzyj dodane', 'Review added') + ' (' + n + ')', wartosc: 'przeglad' }] });
  if (co === 'przeglad') { przeglad.value = !przeglad.value; return; }
  if (!co || zajety.value) return;
  zajety.value = true;
  try { await wybierzZdjecia(aparat.value.$el, co, T); } catch (blad) { /* błąd pokazuje strona (zdarzenie oest:blad-zdjec) */ } finally { zajety.value = false; }
}
</script>
