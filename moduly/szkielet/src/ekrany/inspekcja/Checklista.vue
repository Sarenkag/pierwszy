<!-- Tylko widok: kolejność, treść i stan pochodzą z i-checklista.js (checksDane w widoki.js); akcje idą do kontroler.akcja.
     Układ pytań, wariant B (Grzegorz 25.11.2026, „tak” 28.11.2026): pomieszczenie = karta GrupaPytan z licznikiem, pytanie = klocek Pytanie.
     data-ui="ck-row" + data-state na pytaniu to kontrakt form-ui.js (licznik w nagłówku sekcji); uwaga pomieszczenia: ion-input[data-room] (i-checklista.js). -->
<template>
  <GrupaPytan v-for="g in d.grupy" :key="g.id || '-'" :T="T" :nazwa="g.nazwa" :miejsce="g.miejsce" :pytania="g.wiersze" :rozwinieta="g.rozwinieta">
    <Pytanie v-for="r in g.wiersze" :key="r.i" data-ui="ck-row" :data-state="r.stan" :T="T" :p="r"
      @odpowiedz="s => kontroler.akcja('odpowiedz', r.i, s)" @powod="id => kontroler.akcja('powod', r.i, id)"
      @notatka="t => kontroler.akcja('notatka', r.i, t)" @zdjecie="(co, n) => kontroler.akcja('zdjecie', r.i, co, n)" />
    <ion-item v-if="g.uwaga"><ion-input data-ui="room-note" type="text" :data-room="g.uwaga.id" :value="g.uwaga.tekst" :placeholder="g.uwaga.podpowiedz" :aria-label="g.uwaga.etykieta"></ion-input></ion-item>
  </GrupaPytan>
</template>

<script setup>
import { IonItem, IonInput } from '@ionic/vue';
import GrupaPytan from '../../czesci/GrupaPytan.vue';
import Pytanie from '../../czesci/Pytanie.vue';
import { uzyjKontrolera } from '../../czesci/kontroler.js';
const props = defineProps({ kontroler: Object, T: Function });
const d = uzyjKontrolera(props.kontroler);
</script>
