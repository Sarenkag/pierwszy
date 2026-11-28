import { IonChip } from '@ionic/vue';
import { layersOutline, clipboardOutline, mailOutline } from 'ionicons/icons';
import NaglowekKarty from './NaglowekKarty.vue';
// Nagłówek karty – jeden dla góry, środka i dołu ekranu inspekcji (Grzegorz 28/11/2026). Teksty w przykładzie to przykład, nie dane.
export default { title: 'Klocki/Inspekcja/Nagłówek karty', component: NaglowekKarty,
  args: { ikona: layersOutline, nazwa: 'Przykładowe pomieszczenie', miejsce: 'Tower A · L1', licznik: '4/4 OK' },
  render: (a) => ({ components: { NaglowekKarty, IonChip }, setup: () => ({ a }), template: '<NaglowekKarty :ikona="a.ikona"><h2>{{ a.nazwa }}</h2><p>{{ a.miejsce }}</p><template #end><ion-chip slot="end" outline color="success">{{ a.licznik }}</ion-chip></template></NaglowekKarty>' }) };
export const Grupa = { name: 'Grupa pytań' };
export const Inspekcja = { name: 'Inspekcja (góra)', args: { ikona: clipboardOutline, nazwa: 'Przykładowa inspekcja', miejsce: 'Tower B · LG', licznik: '6/6 OK' } };
export const Wysylka = { name: 'Wysyłka (dół)', args: { ikona: mailOutline, nazwa: 'Wysyłka', miejsce: 'PDF + Word', licznik: '' } };
