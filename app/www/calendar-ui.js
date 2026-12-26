(function(w){
  'use strict';
  // Kalendarz i grafik (Ustawienia → Kalendarz): rysuje go rama Ionic + Vue (moduly/szkielet/src/ekrany/KalendarzGrafik.vue); tu tylko dane i akcje.
  // Każda akcja oddaje { tekst, blad } (albo { lista } dla list kalendarzy telefonu); ekran tylko to pokazuje.
  const L=(pl,en)=>w.OESTT(pl,en);
  const cfg=()=>w.OESTSettings.get().calendar;
  const errText=m=>w.OESTBledy?w.OESTBledy.text(m):m;
  const liczba=c=>c?Object.keys(c.days).length:0;
  // stan synchronizacji inspekcji (z kalendarza telefonu) i odczytu grafiku; gdy nic się nie stało – tekst pusty/„jeszcze nie”
  function statusSync(){try{const s=w.OESTCalendar.status();return s.lastError?L('Błąd:','Error:')+' '+errText(s.lastError):s.lastSyncAt?L('Zapisano w kalendarzu telefonu:','Saved to phone calendar:')+' '+new Date(s.lastSyncAt).toLocaleString()+'. '+L('Synchronizację z Google wykonuje Android.','Android handles Google sync.'):L('Jeszcze nie synchronizowano.','Not synced yet.');}catch(e){return e.message;}}
  function statusGrafiku(){try{const st=w.OESTCalendar.status(),c=w.OESTSettings.calendarShifts&&w.OESTSettings.calendarShifts();return st.shiftError?L('Błąd:','Error:')+' '+errText(st.shiftError):c?L('Odczytano '+liczba(c)+' dni pracy (SMART WORK).','Read '+liczba(c)+' workdays (SMART WORK).'):'';}catch(e){return errText(e.message);}}
  function dane(){const c=cfg();return {grafik:{kalendarz:c.shiftCalendarId?c.shiftCalendarName:'',status:statusGrafiku()},inspekcje:{wlaczona:!!c.enabled,konto:c.accountName||'',nazwa:c.name||'',status:statusSync()},pola:{exportInspections:!!c.exportInspections,shiftMarkers:!!c.shiftMarkers,weeks:c.weeks,workdayMode:c.workdayMode,groups:c.groups.slice()}};}
  // jedno konto na telefonie: nazwa bez adresu; wiecej kont: nazwa najpierw, konto po niej (Grzegorz 26/12/2026)
  const opcje=(list,cur)=>{const jedno=list.every(c=>c.account===list[0].account);return list.map(c=>({id:c.id,tekst:jedno?c.name:c.name+' · '+c.account,wybrany:c.id===cur}));};
  /* kr=[tytuł, krok, tekst sukcesu]: lista kroków (OESTLadowanie.kroki, Grzegorz 29/11/2026); kalendarz idzie przez kalendarz telefonu – bez sprawdzania internetu */
  async function wykonaj(fn,kr){const k=kr&&w.OESTLadowanie.kroki(kr[0]),t=e=>errText(e.message);try{const r=k?await k.krok(kr[1],fn):await fn();if(k&&r)(r.blad?k.blad:k.gotowe)(r.tekst||kr[2]);return r;}catch(e){if(k&&!k.zakonczone())k.blad(t(e));return {tekst:t(e),blad:true};}}
  // kalendarz inspekcji PPM (Google Calendar przez kalendarz telefonu)
  const listaInspekcji=()=>wykonaj(async()=>({lista:opcje(await w.OESTCalendar.calendars(),cfg().nativeCalendarId)}));
  const wlacz=(id,potwierdzone)=>!potwierdzone?Promise.resolve({tekst:L('Potwierdź wybór kalendarza.','Confirm the calendar choice.'),blad:true}):wykonaj(async()=>{await w.OESTCalendar.enable(id);return {tekst:L('Włączono. Zapisano wydarzenia w telefonie; Android synchronizuje je z Google.','Enabled. Events saved to phone; Android syncs them to Google.'),blad:false};},[L('Włącz kalendarz inspekcji','Enable the inspection calendar'),L('Zapisuję inspekcje w kalendarzu telefonu…','Saving inspections to the phone calendar…')]);
  const synchronizuj=()=>wykonaj(async()=>{if(!cfg().enabled)throw Error(L('Najpierw włącz kalendarz.','Enable the calendar first.'));await w.OESTCalendar.sync(true);return {tekst:'',blad:false};},[L('Synchronizuj kalendarz','Sync the calendar'),L('Zapisuję inspekcje w kalendarzu telefonu…','Saving inspections to the phone calendar…'),L('Kalendarz zsynchronizowany.','Calendar synced.')]);
  const otworz=()=>wykonaj(async()=>{await w.Capacitor?.Plugins.OESTCalendar?.openCalendar();if(!w.Capacitor?.isNativePlatform())throw Error('ANDROID_CALENDAR_REQUIRED');return null;});
  const wylacz=()=>wykonaj(async()=>{const usunac=await w.OESTOkna.pytaj({tytul:L('Wyłączyć synchronizację?','Disable sync?'),tresc:L('Usunąć wydarzenia utworzone przez tę aplikację? Sam kalendarz i inne wydarzenia pozostaną.','Remove events created by this app? The calendar and other events remain.'),ok:L('Usuń wydarzenia','Remove events'),anuluj:L('Zachowaj','Keep'),niebezpieczne:true});await w.OESTCalendar.disable(usunac);return {tekst:L('Synchronizacja wyłączona.','Sync disabled.'),blad:false};});
  /* Grafik zmian z kalendarza Google (Grzegorz 14/11/2026): osobny kalendarz grafiku (SMART WORK), osobny kalendarz inspekcji */
  const listaGrafiku=()=>wykonaj(async()=>({lista:opcje(await w.OESTCalendar.calendars(),cfg().shiftCalendarId)}));
  const grafikUzywaj=id=>wykonaj(async()=>{await w.OESTCalendar.bindShiftCalendar(id);return {tekst:'',blad:false};});
  const grafikOdczytaj=()=>wykonaj(async()=>{if(!cfg().shiftCalendarId)throw Error('CALENDAR_NOT_ENABLED');await w.OESTCalendar.readShifts();return {tekst:'',blad:false};},[L('Odczytaj grafik','Read shifts'),L('Odczytuję grafik z kalendarza…','Reading shifts from the calendar…'),L('Grafik odczytany.','Shifts read.')]);
  w.OESTCalendarUI={dane,listaInspekcji,wlacz,synchronizuj,otworz,wylacz,listaGrafiku,grafikUzywaj,grafikOdczytaj};
})(window);
