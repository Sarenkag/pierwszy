// Strona części w Storybooku (storybook/). Każda część w czesci/ ma swoją stronę – pilnuje app/tests/storybook-czesci.test.cjs.
// Połączenie czyta stan z window.OESTSettingsUI (app/www): tu zastępczy stan tylko do podglądu wyglądu.
import Polaczenie from './Polaczenie.vue';
const stany = { gmail: 'Połączono: demo@example.com', drive: 'Brak połączenia' }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
window.OESTSettingsUI = window.OESTSettingsUI || { polaczenieStan: (r) => stany[r] || '–', polaczenieSprawdz: async () => {}, polacz: async () => null };
export default { title: 'Części/Połączenie', component: Polaczenie }; // i18n-ok: dane przykładowe Storybooka, nie tekst apki
export const Polaczono = { args: { rodzaj: 'gmail' } };
export const BrakPolaczenia = { args: { rodzaj: 'drive' } };
