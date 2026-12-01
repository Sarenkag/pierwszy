// Budowanie szkieletu (plik w app/, bo tu są biblioteki) (Ionic + Vue) do jednego pliku: app/www/moduly/szkielet/lib/szkielet.js (+ .css).
// Źródła w moduly/szkielet/src, biblioteki z app/node_modules (dokładne wersje w app/package.json, rejestr docs/ZALEZNOSCI.md).
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const tu = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../moduly/szkielet');
const nm = path.resolve(tu, '../../app/node_modules');
// Układ ramy Ionic (body na cały ekran, przewija tylko ion-content) – lib/struktura.css powstaje w tym samym buildzie,
// bo emptyOutDir czyści lib przy każdym przebudowaniu (także w trybie --watch). Wczytuje go tylko app/www/index.html.
const struktura = { name: 'oest-struktura', generateBundle() { this.emitFile({ type: 'asset', fileName: 'struktura.css', source: fs.readFileSync(path.join(nm, '@ionic/vue/css/structure.css'), 'utf8') }); } };
// Podgląd na PC z Vue DevTools (Grzegorz 01/12/2026): OEST_PODGLAD=1 włącza DevTools – drzewko klocków po nazwach i nazwa pliku .vue.
// Bez tej zmiennej (CI, apka na telefon) DevTools zostają wyłączone.
const podglad = process.env.OEST_PODGLAD === '1';
export default defineConfig({
  root: tu,
  plugins: [vue(), struktura],
  resolve: { alias: [{ find: /^(vue|vue-router|@ionic\/vue|@ionic\/core|@capacitor\/camera|@capacitor\/core|ionicons|@stencil\/vue-output-target)(\/.*)?$/, replacement: nm + '/$1$2' }] },
  define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'false', __VUE_PROD_DEVTOOLS__: podglad ? 'true' : 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
  build: {
    outDir: path.resolve(tu, '../../app/www/moduly/szkielet/lib'), emptyOutDir: true, sourcemap: false, minify: true,
    lib: { entry: path.resolve(tu, 'src/main.js'), formats: ['iife'], name: 'OESTSzkielet', fileName: () => 'szkielet.js', cssFileName: 'szkielet' }
  }
});
