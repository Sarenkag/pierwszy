<!-- Tylko widok: kolejność, treść i stan pochodzą z i-checklista.js (checksDane w widoki.js); akcje idą do kontroler.akcja.
     Układ pytań, wariant B (Grzegorz 25.11.2026, „tak” 28.11.2026): pomieszczenie = karta GrupaPytan z licznikiem, pytanie = klocek Pytanie.
     data-ui="ck-row" + data-state na pytaniu to kontrakt form-ui.js (licznik w nagłówku sekcji); uwaga pomieszczenia: ion-input[data-room] (i-checklista.js).
     Zdjęcie pomieszczenia (Grzegorz 04/12/2026): pod pytaniami karty ten sam aparat co przy pytaniu, z data-pomieszczenie = id pomieszczenia. -->
<template>
  <GrupaPytan v-for="g in d.grupy" :key="g.id || '-'" :T="T" :nazwa="g.nazwa" :miejsce="g.miejsce" :pytania="g.wiersze" :rozwinieta="g.rozwinieta">
    <Pytanie v-for="r in g.wiersze" :key="r.i" data-ui="ck-row" :data-state="r.stan" :T="T" :p="r"
      @odpowiedz="s => kontroler.akcja('odpowiedz', r.i, s)" @powod="id => kontroler.akcja('powod', r.i, id)"
      @notatka="t => kontroler.akcja('notatka', r.i, t)" @zdjecie="(co, n) => kontroler.akcja('zdjecie', r.i, co, n)" />
    <ion-item v-if="g.uwaga"><ion-input data-ui="room-note" type="text" :data-room="g.uwaga.id" :value="g.uwaga.tekst" :placeholder="g.uwaga.podpowiedz" :aria-label="g.uwaga.etykieta"></ion-input></ion-item>
    <template v-if="g.id">
      <ion-item lines="none">
        <ion-label>{{ T('Zdjęcie pomieszczenia', 'Room photo') }}</ion-label>
        <AparatPunktu slot="end" :data-pomieszczenie="g.id" :liczba="g.zdjecia.length" :tytul="g.nazwa" v-model:przeglad="przeglad[g.id]" :T="T" />
      </ion-item>
      <PrzegladZdjec v-if="przeglad[g.id] && g.zdjecia.length" :zdjecia="g.zdjecia" :edycja="g.edycja" :T="T" @zdjecie="(co, n) => kontroler.akcja('zdjecie', null, co, n)" />
    </template>
  </GrupaPytan>
</template>

<script setup>
import { IonItem, IonInput, IonLabel } from '@ionic/vue';
import { reactive } from 'vue';
import GrupaPytan from '../../czesci/GrupaPytan.vue';
import Pytanie from '../../czesci/Pytanie.vue';
import AparatPunktu from '../../czesci/AparatPunktu.vue';
import PrzegladZdjec from '../../czesci/PrzegladZdjec.vue';
import { uzyjKontrolera } from '../../czesci/kontroler.js';
const props = defineProps({ kontroler: Object, T: Function });
const d = uzyjKontrolera(props.kontroler);
const przeglad = reactive({}); // pomieszczenie → widać miniatury zdjęć pomieszczenia
</script>
