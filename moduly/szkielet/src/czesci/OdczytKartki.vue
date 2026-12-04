<!-- Okienko „Odczyt kartki – sprawdź tydzień” (Water Feature, Grzegorz 04/12/2026): co Gemma odczytała z kartki, dzień pod dniem.
     Kolumna „tak”: przełącznik ✓ ✗ (te same ikonki i kolory co w wierszu pytania, czesci/pytania.js); liczba: pole do wpisania (pH / brom X.XX, temperatura pełne stopnie).
     Pole puste, niepewne albo poza formatem / przedziałem ma czerwone „Sprawdź” (jak podpowiedź przy pytaniu). Logika, sprawdzanie i zapis po „Zatwierdź”:
     inspekcje/i-flushing.js (poprawTydzien) i inspekcje/flush.js; tu tylko komponenty Ionic.
     Kontroler: dane() → { podpowiedz, dni: [{ nazwa, pola: [{ k, nazwa, typ: 'tak'|'ph'|'temp', v, sprawdz }] }] }; akcja('ustaw', k, wartość). -->
<template>
  <ion-note>{{ d.podpowiedz }}</ion-note>
  <ion-list v-for="dz in d.dni" :key="dz.nazwa" lines="full">
    <ion-list-header><ion-label>{{ dz.nazwa }}</ion-label></ion-list-header>
    <ion-item v-for="p in dz.pola" :key="p.k">
      <ion-label v-if="p.typ === 'tak'" class="ion-text-wrap"><ion-badge v-if="p.sprawdz" color="danger">{{ T('Sprawdź', 'Check') }}</ion-badge> {{ p.nazwa }}</ion-label>
      <ion-buttons v-if="p.typ === 'tak'" slot="end" :aria-label="dz.nazwa + ' · ' + p.nazwa">
        <ion-button v-for="b in TAK_NIE" :key="b.stan" size="small" :fill="p.v === b.stan ? 'solid' : 'clear'" :color="p.v === b.stan ? KOLOR_ODPOWIEDZI[b.klasa] : 'medium'"
          :aria-label="b.tekst" :aria-pressed="p.v === b.stan" @click="k.akcja('ustaw', p.k, p.v === b.stan ? '' : b.stan)"><ion-icon slot="icon-only" :icon="IKONA_ODPOWIEDZI[b.klasa]" aria-hidden="true"></ion-icon></ion-button>
      </ion-buttons>
      <ion-input v-else type="text" inputmode="decimal" label-placement="stacked" :value="p.v" :placeholder="p.typ === 'ph' ? T('np. 7.05', 'e.g. 7.05') : T('pełne stopnie, np. 12', 'whole degrees, e.g. 12')"
        :aria-label="dz.nazwa + ' · ' + p.nazwa" @ionInput="e => k.akcja('ustaw', p.k, e.detail.value)">
        <ion-label slot="label" class="ion-text-wrap"><ion-badge v-if="p.sprawdz" color="danger">{{ T('Sprawdź', 'Check') }}</ion-badge> {{ p.nazwa }}</ion-label>
      </ion-input>
    </ion-item>
  </ion-list>
</template>

<script setup>
import { IonNote, IonList, IonListHeader, IonItem, IonLabel, IonBadge, IonButtons, IonButton, IonIcon, IonInput } from '@ionic/vue';
import { uzyjKontrolera } from './kontroler.js';
import { KOLOR_ODPOWIEDZI, IKONA_ODPOWIEDZI } from './pytania.js';
const props = defineProps({ T: Function, kontroler: Object });
const k = props.kontroler;
const d = uzyjKontrolera(k);
const TAK_NIE = [{ stan: 'yes', tekst: 'Yes', klasa: 'ok' }, { stan: 'no', tekst: 'No', klasa: 'fail' }];
</script>
