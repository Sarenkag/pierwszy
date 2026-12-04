// Jeden wybór zdjęć w apce (aparat apki albo galeria telefonu) – kafelki DodajZdjecie.vue i aparat przy pytaniu (Pytanie.vue).
// Protokół zdarzeń na elemencie, który otworzył wybór (konsument ustala kontekst, zanim otworzy się aparat/galeria, żeby zmiana
// formularza w trakcie nie przypisała zdjęcia innemu urządzeniu):
//   oest:wybor-zdjec (detail = kontekst do uzupełnienia) → oest:zdjecia { lista, kontekst } | oest:blad-zdjec { blad, kontekst } → oest:koniec-wyboru-zdjec
// wybierzZdjecia(el, tryb 'aparat'|'galeria', T) → Promise<File[]|null> (null = anulowane); błąd rzuca dalej po zdarzeniu oest:blad-zdjec.
import { Camera } from '@capacitor/camera';
export async function wybierzZdjecia(el, tryb, T) {
  const kontekst = {};
  el.dispatchEvent(new CustomEvent('oest:wybor-zdjec', { bubbles: true, detail: kontekst }));
  try {
    let lista;
    if (tryb === 'aparat') {
      if (!window.OESTAparat) throw new Error(T('Aparat jest niedostępny.', 'Camera is unavailable.'));
      const blob = await window.OESTAparat.take(kontekst.opcje || {});
      lista = blob ? [new File([blob], 'zdjecie.jpg', { type: blob.type || 'image/jpeg', lastModified: Date.now() })] : [];
    } else {
      const wynik = await Camera.pickImages({});
      lista = await Promise.all(wynik.photos.map(async (p, i) => {
        const response = await fetch(p.webPath);
        if (!response.ok) throw new Error(T('Nie udało się wczytać zdjęcia.', 'Could not load photo.'));
        const blob = await response.blob();
        return new File([blob], `zdjecie-${i + 1}.${p.format || 'jpg'}`, { type: blob.type, lastModified: Date.now() });
      }));
    }
    el.dispatchEvent(new CustomEvent('oest:zdjecia', { bubbles: true, detail: { lista, kontekst } }));
    return lista;
  } catch (blad) {
    if (/cancel|anulow/i.test(String(blad && blad.message || blad))) return null;
    el.dispatchEvent(new CustomEvent('oest:blad-zdjec', { bubbles: true, detail: { blad, kontekst } }));
    throw blad;
  } finally { el.dispatchEvent(new CustomEvent('oest:koniec-wyboru-zdjec', { bubbles: true, detail: { kontekst } })); }
}
// × na miniaturze: usuwa dopiero po „Tak” (Grzegorz 04/12/2026: „Czy chcesz usunąć zdjęcie? Tak, nie”) – jedno pytanie dla wszystkich miniatur inspekcji
export function czyUsunacZdjecie(T) {
  return window.OESTOkna.pytaj({ tytul: T('Czy chcesz usunąć zdjęcie?', 'Do you want to delete the photo?'), ok: T('Tak', 'Yes'), anuluj: T('Nie', 'No'), niebezpieczne: true });
}
