// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Nagłówek nie ma propsów: całą treść daje slot, a dymek z tytułem otwiera przytrzymanie tytułu (450 ms) – stan z przytrzymania, więc nie ma tu drugiej historii z args.
import { IonButton, IonTitle, IonIcon } from '@ionic/vue';
import { arrowBackOutline } from 'ionicons/icons';
import NaglowekInspekcji from './NaglowekInspekcji.vue';
export default { title: 'Części/NaglowekInspekcji', component: NaglowekInspekcji,
  render: () => ({ components: { NaglowekInspekcji, IonButton, IonTitle, IonIcon }, setup: () => ({ arrowBackOutline }),
    template: '<NaglowekInspekcji><ion-button slot="start" fill="clear" aria-label="Wstecz"><ion-icon :icon="arrowBackOutline" aria-hidden="true"></ion-icon></ion-button><ion-title>Przykładowa inspekcja</ion-title><ion-button slot="end" fill="clear">Zapisz</ion-button></NaglowekInspekcji>' }) }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Pasek = { args: {} };