import WierszKlocka from './WierszKlocka.vue';
// Wiersz pod klockiem nagłówka (Grzegorz 30/11/2026): z prawej ⋮ (Reactive) albo etap | ⚙ ⋮ (inspekcja). Przykład, nie dane.
export default { title: 'Klocek/WierszKlocka', component: WierszKlocka,
  render: () => ({ components: { WierszKlocka }, template: '<ion-list><WierszKlocka><template #przyciski><ion-button data-ui="kebab kwadrat" fill="outline">⋮</ion-button></template></WierszKlocka></ion-list>' }) };
export const Reactive = {};
