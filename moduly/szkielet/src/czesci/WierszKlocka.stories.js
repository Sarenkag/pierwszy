import WierszKlocka from './WierszKlocka.vue';
// Wiersz pod klockiem nagłówka inspekcji (Grzegorz 30/11/2026): z lewej etap, z prawej ⚙ ⋮. Przykład, nie dane.
export default { title: 'Klocek/WierszKlocka', component: WierszKlocka,
  render: () => ({ components: { WierszKlocka }, template: '<ion-list><WierszKlocka>Etap<template #przyciski><ion-button data-ui="kwadrat" fill="outline">⚙</ion-button><ion-button data-ui="kebab kwadrat" fill="outline">⋮</ion-button></template></WierszKlocka></ion-list>' }) };
export const Inspekcja = {};
