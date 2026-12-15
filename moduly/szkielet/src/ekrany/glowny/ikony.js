// Ikony ekranu głównego (tylko Ionicons): pogoda z kodu Open-Meteo (OESTHome: nazwa ikony), kafelki modułów i podkafelki działów, powiadomienia.
import { calendarClearOutline, sunnyOutline, partlySunnyOutline, cloudyOutline, cloudOutline, thunderstormOutline, snowOutline, rainyOutline,
  clipboardOutline, warningOutline, flashOutline, calendarOutline, keyOutline, documentTextOutline, newspaperOutline, settingsOutline,
  mailOutline, logoGoogle, downloadOutline, mapOutline } from 'ionicons/icons';
export const POGODA = { sunny: sunnyOutline, 'partly-sunny': partlySunnyOutline, cloudy: cloudyOutline, cloud: cloudOutline, thunderstorm: thunderstormOutline, snow: snowOutline, rainy: rainyOutline };
export const KAFELKI = { inspekcje: clipboardOutline, reactive: warningOutline, powertrace: flashOutline, kalendarz: calendarClearOutline, klucze: keyOutline, handover: documentTextOutline, nowosci: newspaperOutline, ustawienia: settingsOutline, plan: mapOutline }; // plan: podkafelek „Plan Tower B” w dziale Power trace (07/12/2026)
export const POWIADOMIENIA = { insp: clipboardOutline, rx: warningOutline, mail: mailOutline, drive: logoGoogle, upd: downloadOutline };
