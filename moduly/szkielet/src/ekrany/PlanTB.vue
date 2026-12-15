<!-- Plan Tower B (Grzegorz 07/12/2026): przełącznik pięter (Lower Ground / Upper Ground), plan z pomieszczeniami, „Zaznacz” (kropka gaśnicy
     albo urządzenia w okienku Okno.vue), karta pomieszczenia lub kropki pod planem, legenda i gaśnice bez miejsca na planie.
     Dane, reguły i rysunek: OESTPlanTB (app/www/plan-tb.js) – plan to obrazek SVG z modułu. Tu tylko wspólne części i dotyk:
     jeden palec przesuwa plan, dwa palce (albo kółko myszy) powiększają, stuknięcie = pomieszczenie / kropka / nowa kropka. -->
<template>
  <div class="ion-padding">
    <ion-note>{{ d.opis }}</ion-note>
    <Filtr :T="T" :opcje="d.pietra" :wybrane="d.pietro" @zmiana="id => P.akcja('pietro', id)"></Filtr>
    <ion-button :fill="d.zaznacz ? 'solid' : 'outline'" :aria-pressed="d.zaznacz" data-akcja="zaznacz" @click="P.akcja('zaznacz')">{{ T('Zaznacz', 'Mark') }}</ion-button>
    <p><ion-note>{{ d.podpowiedz }}</ion-note></p>
    <ion-note v-if="d.blad" color="danger" role="alert">{{ d.blad }}</ion-note>
    <ion-card>
      <ion-img ref="plan" :src="d.obraz" :alt="T('Plan piętra Tower B', 'Tower B floor plan')"
        @touchstart="start" @touchmove="ruch" @touchend="koniec" @touchcancel="koniec" @click="klik" @wheel="kolko"></ion-img>
    </ion-card>
    <ion-list lines="none">
      <ion-item v-for="l in d.legenda" :key="l.id">
        <ion-icon slot="start" :icon="l.ikona === 'kropka' ? ellipse : square" :color="l.kolor" aria-hidden="true"></ion-icon>
        <ion-label>{{ l.tekst }}</ion-label>
      </ion-item>
    </ion-list>
    <ion-card v-if="d.karta">
      <ion-card-header>
        <ion-card-title>{{ d.karta.tytul }}</ion-card-title>
        <ion-card-subtitle>{{ d.karta.kod }}</ion-card-subtitle>
      </ion-card-header>
      <ion-card-content v-if="d.karta.rodzaj === 'pomieszczenie'">
        <p v-if="d.karta.tekst">{{ d.karta.tekst }}</p>
        <div v-for="s in d.karta.sekcje" :key="s.id">
          <h3>{{ s.tytul }}</h3>
          <ion-list v-if="s.pozycje.length" lines="none">
            <ion-item v-for="(x, i) in s.pozycje" :key="i"><ion-label class="ion-text-wrap" :color="s.brak ? 'danger' : undefined">{{ x }}</ion-label></ion-item>
          </ion-list>
          <p v-else><ion-note>{{ s.pusto }}</ion-note></p>
        </div>
      </ion-card-content>
      <ion-card-content v-else>
        <ion-button fill="outline" data-akcja="wroc" @click="P.akcja('wroc')">{{ T('Wróć', 'Back') }}</ion-button>
        <ion-button fill="outline" color="danger" data-akcja="usun-kropke" @click="usun(d.karta.id)">{{ T('Usuń kropkę', 'Delete dot') }}</ion-button>
      </ion-card-content>
    </ion-card>
    <p v-else><ion-note>{{ T('Stuknij pomieszczenie na planie.', 'Tap a room on the plan.') }}</ion-note></p>
    <ion-card>
      <ion-card-header><ion-card-subtitle>{{ d.uwaga.tytul }}</ion-card-subtitle></ion-card-header>
      <ion-card-content>
        <p v-for="(x, i) in d.uwaga.pozycje" :key="i">{{ x }}</p>
      </ion-card-content>
    </ion-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { IonNote, IonButton, IonCard, IonImg, IonList, IonItem, IonIcon, IonLabel, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent } from '@ionic/vue';
import { ellipse, square } from 'ionicons/icons';
import Filtr from '../czesci/Filtr.vue';
import NowaKropka from './plan-tb/NowaKropka.vue';
const props = defineProps({ T: Function, wersja: Number });
const P = window.OESTPlanTB;
const n = ref(0), odswiez = () => { n.value++; };
const d = computed(() => (props.wersja, n.value, P.dane()));
const plan = ref(null);
const el = () => plan.value && plan.value.$el;
function szerokosc() { const e = el(); if (e) P.szerokosc(e.getBoundingClientRect().width); }

// dotyk: ułamki obrazka liczy moduł; tu tylko śledzenie palców
let g = null, dotyk = 0;
const palce = e => [...e.touches].map(t => ({ x: t.clientX, y: t.clientY }));
const odl = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function start(e) { g = { t: palce(e), ruch: e.touches.length > 1 }; }
function ruch(e) {
  if (!g) return;
  e.preventDefault(); // plan przesuwa się pod palcem, strona stoi
  const t = palce(e), r = e.currentTarget.getBoundingClientRect();
  if (t.length >= 2 && g.t.length >= 2) {
    const m = { x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2 }, pm = { x: (g.t[0].x + g.t[1].x) / 2, y: (g.t[0].y + g.t[1].y) / 2 };
    P.przesun((m.x - pm.x) / r.width, (m.y - pm.y) / r.height);
    if (odl(g.t[0], g.t[1]) > 0) P.powieksz(odl(t[0], t[1]) / odl(g.t[0], g.t[1]), (m.x - r.left) / r.width, (m.y - r.top) / r.height);
    g.ruch = true;
  } else if (t.length === 1 && g.t.length === 1) {
    const dx = t[0].x - g.t[0].x, dy = t[0].y - g.t[0].y;
    if (!g.ruch && Math.hypot(dx, dy) < 8) return; // jeszcze stuknięcie
    g.ruch = true;
    P.przesun(dx / r.width, dy / r.height);
  }
  g.t = t;
}
function koniec(e) {
  dotyk = Date.now();
  if (g && !g.ruch && e.type === 'touchend' && !e.touches.length && g.t.length === 1) stuk(g.t[0], e.currentTarget);
  g = g && e.touches.length ? { t: palce(e), ruch: true } : null;
}
function klik(e) { if (Date.now() - dotyk > 700) stuk({ x: e.clientX, y: e.clientY }, e.currentTarget); } // mysz (dotyk obsłużony wyżej)
function kolko(e) {
  e.preventDefault();
  const r = e.currentTarget.getBoundingClientRect();
  P.powieksz(e.deltaY < 0 ? 1.15 : 1 / 1.15, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
}
async function stuk(p, cel) {
  const r = cel.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const nowa = P.stuk((p.x - r.left) / r.width, (p.y - r.top) / r.height, 16 / r.width);
  if (!nowa) return;
  const o = await window.OESTOkna.okno({ tytul: () => props.T('Nowa kropka', 'New dot'), komponent: NowaKropka, wlasciwosci: { miejsce: nowa.miejsce },
    ok: props.T('Zapisz', 'Save'), anuluj: props.T('Anuluj', 'Cancel'), karta: true }).catch(() => null); // blad-ok: a failed dialog counts as cancel, no dot is added
  if (o && o.ok && o.dane) P.dodaj(o.dane); else P.anuluj();
}
async function usun(id) {
  const tak = await window.OESTOkna.pytaj({ tytul: props.T('Usunąć tę kropkę?', 'Delete this dot?'), ok: props.T('Tak', 'Yes'), anuluj: props.T('Nie', 'No'), niebezpieczne: true });
  if (tak) P.usun(id);
}
onMounted(() => { window.addEventListener('oest:plan-tb', odswiez); window.addEventListener('resize', szerokosc); P.wejdz(); szerokosc(); });
onUnmounted(() => { window.removeEventListener('oest:plan-tb', odswiez); window.removeEventListener('resize', szerokosc); });
</script>
