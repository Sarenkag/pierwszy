// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Okno to ion-modal: przycisk otwiera je tak jak OESTOkna.okno w apce.
import { IonButton, modalController } from '@ionic/vue';
import Okno from './Okno.vue';
import InfoInspekcji from './InfoInspekcji.vue';
import { Przyklad } from './InfoInspekcji.stories.js';
const Tresc = { props: ['T'], template: '<p>Czy na pewno usunąć zdjęcie?</p>' }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export default { title: 'Części/Okno', component: Okno, // i18n-ok: dane przykładowe Storybooka, nie tekst apki
  render: (args) => ({ components: { IonButton }, setup() {
    const otworz = async () => { const m = await modalController.create({ component: Okno, componentProps: { ...args, komponent: args.komponent || Tresc } }); await m.present(); };
    return { otworz }; }, template: '<ion-button @click="otworz">Otwórz okno</ion-button>' }) }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const ZPrzyciskami = { args: { tytul: 'Usuń zdjęcie', ok: 'Usuń', niebezpieczne: true } }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const BezPrzyciskow = { args: { tytul: 'Informacje', komponent: InfoInspekcji, wlasciwosci: Przyklad.args, bezPrzyciskow: true } };
