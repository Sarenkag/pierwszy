<!-- Jedno pytanie = jeden wiersz (układ pytań, wariant B – Grzegorz 25.11.2026, „tak” 28.11.2026). Checklisty i Flushing.
     Nazwa w pierwszej linijce na całą szerokość (Grzegorz 01/12/2026: nazwa łamała się w środku słów, „Groun / d”); pod nią
     przełącznik ✓ ✗ – (ikonki jak na obrazku B, Grzegorz 28/11/2026:
     Yes/TAK = ✓, No/NIE = ✗, N/A = –; słowa z rodzaju inspekcji zostają w etykiecie i w raporcie), aparat z licznikiem zdjęć i notatka
     jako kwadraciki (data-ui="kwadrat" – ten sam wygląd co ⚙ ⋮ i kalendarz w karcie inspekcji; zawsze wprost w wierszu,
     nie w ion-buttons – ion-buttons zmienia wygląd przycisku i kwadraciki wyglądały różnie, Grzegorz 28/11/2026).
     Aparat: wspólny klocek AparatPunktu (okienko Z galerii / Zrób zdjęcie / Przejrzyj dodane (N)) z data-punkt = numer pytania,
     miniatury: PrzegladZdjec, domyślnie schowane – otwiera/zamyka je kwadracik „Podgląd zdjęć” (bez zdjęć: „Brak zdjęć”) albo „Przejrzyj dodane”
     w okienku aparatu (Grzegorz 04/12/2026); drugi wiersz (✓ ✗ –, aparat, notatka, podgląd) rozłożony równo na całą szerokość; co drugie pytanie ma jaśniejsze tło (data-pytanie), żeby pytania się nie zlewały; podgląd i notatka mają zieloną obwódkę (data-dodane), gdy są zdjęcia / notatka; zapis i podpis w raporcie robi strona inspekcji.
     Pytanie bez przycisków (pole liczbowe listy tygodnia Water Feature, 04/12/2026) – bez przełącznika, zostaje pole odczytu, aparat, notatka i podgląd.
     p: { i, tekst, stan, etykieta, przyciski, sugestia, poprzednio, ostatni, powody: [{ id, tekst, wybrany }], zdjecia: [{ i, url, alt }], edycja,
          notatka: { tekst, podpowiedz, zawsze, odczyt } }
     Zdarzenia: odpowiedz(stan), powod(id), notatka(tekst), zdjecie('usun'|'edytuj', nr zdjęcia); błąd zdjęcia – zdarzenie oest:blad-zdjec. -->
<template>
  <div data-pytanie>
    <ion-item data-ui="pytanie" lines="none">
      <ion-label class="ion-text-wrap" :color="klasa === 'ok' ? undefined : KOLOR_ODPOWIEDZI[klasa]">
        <ion-badge v-if="p.sugestia" color="danger">{{ p.sugestia }}</ion-badge> {{ p.tekst }}
        <p v-if="p.poprzednio"><ion-text color="danger">{{ p.poprzednio }}</ion-text></p>
        <p v-if="p.ostatni"><ion-text color="medium">{{ p.ostatni }}</ion-text></p>
      </ion-label>
    </ion-item>
    <ion-item lines="full">
      <ion-grid class="ion-no-padding" data-ui="pytanie-przyciski"><ion-row class="ion-justify-content-evenly ion-align-items-center">
        <ion-buttons v-if="p.przyciski.length" role="group" data-ui="odpowiedzi" :aria-label="p.etykieta">
          <ion-button v-for="b in p.przyciski" :key="b.stan" size="small" :fill="p.stan === b.stan ? 'solid' : 'clear'" :color="p.stan === b.stan ? KOLOR_ODPOWIEDZI[b.klasa] : 'medium'"
            :aria-label="b.etykieta || b.tekst" :aria-pressed="p.stan === b.stan" @click="emit('odpowiedz', b.stan)"><ion-icon slot="icon-only" :icon="IKONA_ODPOWIEDZI[b.klasa]" aria-hidden="true"></ion-icon></ion-button>
        </ion-buttons>
        <AparatPunktu :data-punkt="p.i" :liczba="p.zdjecia.length" :tytul="p.tekst" v-model:przeglad="przeglad" :T="T" />
        <ion-button data-ui="kwadrat" fill="outline" :color="widacNotatke && !tekst ? 'primary' : undefined" :data-dodane="tekst ? '' : undefined" :aria-label="T('Notatka: ', 'Note: ') + p.tekst + (tekst ? T(' – dodana', ' – added') : '')" :aria-expanded="widacNotatke" @click="notatka">
          <ion-icon slot="icon-only" :icon="documentText" aria-hidden="true"></ion-icon>
        </ion-button>
        <ion-button data-ui="kwadrat" fill="outline" :data-dodane="p.zdjecia.length ? '' : undefined"
          :aria-label="T('Podgląd zdjęć: ', 'Photo preview: ') + p.tekst + ' (' + p.zdjecia.length + ')'" :aria-expanded="!!(przeglad && p.zdjecia.length)" @click="podglad">
          <ion-icon slot="icon-only" :icon="images" aria-hidden="true"></ion-icon>
        </ion-button>
      </ion-row></ion-grid>
    </ion-item>
    <ion-item v-for="r in p.powody" :key="r.id" lines="none"><ion-checkbox :checked="r.wybrany" @ionChange="emit('powod', r.id)">{{ r.tekst }}</ion-checkbox></ion-item>
    <ion-item v-if="widacNotatke">
      <ion-input ref="pole" type="text" :value="p.notatka.tekst" :placeholder="p.notatka.podpowiedz" :inputmode="p.notatka.odczyt ? 'decimal' : undefined"
        :aria-label="T('Notatka: ', 'Note: ') + p.tekst" @ionInput="e => { wpis = e.detail.value; emit('notatka', wpis); }"></ion-input>
    </ion-item>
    <PrzegladZdjec v-if="przeglad && p.zdjecia.length" :zdjecia="p.zdjecia" :edycja="p.edycja" :T="T" @zdjecie="(co, n) => emit('zdjecie', co, n)" />
  </div>
</template>

<script setup>
import { IonItem, IonGrid, IonRow, IonLabel, IonBadge, IonText, IonButtons, IonButton, IonIcon, IonCheckbox, IonInput } from '@ionic/vue';
import { ref, computed, watch, nextTick } from 'vue';
import { documentText, images } from 'ionicons/icons';
import AparatPunktu from './AparatPunktu.vue';
import PrzegladZdjec from './PrzegladZdjec.vue';
import { klasaOdpowiedzi, KOLOR_ODPOWIEDZI, IKONA_ODPOWIEDZI } from './pytania.js';
const props = defineProps({ p: Object, T: { type: Function, default: (pl) => pl } });
const emit = defineEmits(['odpowiedz', 'powod', 'notatka', 'zdjecie']);
const pole = ref(null), przeglad = ref(false), otwarta = ref(false);
const klasa = computed(() => klasaOdpowiedzi(props.p));
// wpis = tekst wpisany tutaj (strona nie odświeża widoku przy każdej literze); nowa notatka ze strony (np. szkic) go zastępuje
const wpis = ref(null);
watch(() => props.p.notatka.tekst, () => { wpis.value = null; });
const tekst = computed(() => wpis.value != null ? wpis.value : props.p.notatka.tekst);
const widacNotatke = computed(() => !!(props.p.notatka.zawsze || tekst.value || otwarta.value));
// podgląd zdjęć: otwiera/zamyka miniatury; bez zdjęć tylko komunikat „Brak zdjęć”
function podglad() {
  if (!props.p.zdjecia.length) { window.OESTOkna.pytaj({ tresc: props.T('Brak zdjęć', 'No photos'), tylkoOk: true }); return; }
  przeglad.value = !przeglad.value;
}
// ikonka notatki: otwiera pole (kursor w nim); puste pole zamyka drugim stuknięciem
async function notatka() {
  if (widacNotatke.value && !tekst.value && !props.p.notatka.zawsze) { otwarta.value = false; return; }
  otwarta.value = true; await nextTick(); if (pole.value) pole.value.$el.setFocus();
}
</script>
