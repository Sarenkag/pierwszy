/* Przyciski Vantify na karcie Reactive (Grzegorz 18/11/2026 „Tak”, PROD-038).
   Open Vantify: Summary = nazwa, Description = „Dodaj info na start” (+ miejsce), oba po angielsku, podgląd i poprawa przed wysłaniem.
     Po założeniu przycisk: „✓ Vantify #nr” (drugi raz się nie da). Bez PDF (Grzegorz 18/11: „przy tworzeniu nie musimy robić pdf”).
   Close Vantify: szary „Czeka na zatwierdzenie”, dopóki Josh nie zatwierdzi (stuknięcie = sprawdź teraz). Potem: braki (zdjęcia po,
     info na koniec) → Wróć / Zamknij mimo to; Job Sheet (tylko PDF, data zdjęcia) → „Tak” → Commence (gdy trzeba) + Complete z plikiem
     → ponowny odczyt; „✓ Zamknięte w Vantify” dopiero, gdy Vantify potwierdzi zamknięcie (PROD-035).
   Pierwszy raz (brak wzoru w telefonie): okno Vantify w apce z tekstem do wklejenia / Job Sheet do pola Upload; apka uczy się z tego.
   Stan na karcie: draft.vantify = {id, status, summary, at, closedAt, photos:{hrefs, seen, ids}}. Ekran reactive.js daje ctx: draft, kreator (OESTKreator albo brak), L, persist, render, message,
   english(scope, extra), jobSheet(date). Bez Capacitora (komputer, testy) przyciski mówią, że to działa w telefonie.
   Ekran z zakładkami (Grzegorz 26/11/2026, wariant B): Zlecenie → „Załóż w Vantify” (open), Zdjęcia → Update (zdjecia), Notatki → Update
   (notatki: Co zrobione, Rekomendacja, na końcu prośba o zatwierdzenie – osobne wiadomości), Zamknięcie → „Zamknij w Vantify” (close).
   Co poszło do Vantify, zostaje zablokowane (wyslane(d)): zlecenie, zdjęcia po id, notatki po rodzaju – z godziną. */
(function (w) {
  'use strict';
  const SITE = 6324, esc = w.OESTNarzedzia?.esc; // esc: moduly/narzedzia (audyt nr 53) – czytane ze strażnikiem (moduł może nie być), przy braku open() pokazuje komunikat
  /* adres zlecenia w oknie Vantify: tylko przez Site (krótki #/user/jobs/<nr>/… daje biały ekran z kółkiem – Grzegorz 26/11/2026) */
  const jobHash = (id, tail) => '#/user/sites/list/details/' + encodeURIComponent(w.btoa('/sites/' + SITE)) + '/jobs/' + encodeURIComponent(w.btoa('/sites/' + SITE + '/jobs/' + id)) + '/' + tail;
  const plugin = () => { const C = w.Capacitor; if (!C?.isNativePlatform?.()) return null; return C.registerPlugin ? C.registerPlugin('Vantify') : C.Plugins?.Vantify || null; };
  const ask = o => w.OESTPrzycisk?.ask ? w.OESTPrzycisk.ask(o) : Promise.resolve(false);
  /* wynik „udało się” osobno od zwykłego komunikatu: w liście kroków (OESTCzesci.kroki, Grzegorz 29/11/2026) = zielone „Gotowe”, reszta = czerwony powód */
  const ok = (x, t) => (x.ok || x.message)(t);
  function state(d) {
    const v = d?.vantify;
    if (!v?.id) return v?.pending ? 'pending' : 'none';
    if (v.closedAt || v.status === 'completed' || v.final) return v.fileSeen === false ? 'nofile' : 'closed';
    return v.status === 'approval_pending' ? 'approval' : 'open';
  }
  /* zdjęcia przed wysłane przy zakładaniu, a niewidoczne przy zleceniu (przegląd Codex #166): {hrefs, seen} na karcie */
  function photosMissing(d) { const p = d?.vantify?.photos; return p && Array.isArray(p.hrefs) ? p.hrefs.filter(h => !(p.seen || []).includes(h)).length : 0; }
  /* pliki wysłane, a jeszcze niewidoczne w Files zlecenia: zdjęcia i Job Sheet (Grzegorz 05/12/2026: „kulturalnie pokazać, że czeka, sprawdza,
     dotarło; kręci się kółko; w tle, nawet gdy przejdę do innej inspekcji; jak sprawdzi, poinformuje”). Na karcie: czekaDo (ISO) = do kiedy
     apka sprawdza sama; po terminie bez pliku nieDotarlo = true (⚠, stuknięcie wysyła jeszcze raz) */
  const SPR_CO = 30000, SPR_ILE = 600000;
  function brakPlikow(v) { const p = v?.photos, h = p && Array.isArray(p.hrefs) ? p.hrefs.filter(x => !(p.seen || []).includes(x)) : []; if (v?.sheet?.href && v.sheet.seen === false) h.push(v.sheet.href); return h; }
  const sprawdza = v => !!(v?.id && v.czekaDo && !v.nieDotarlo && brakPlikow(v).length);
  const nieDotarlo = v => !!(v?.id && v.nieDotarlo && brakPlikow(v).length);
  const czekaj = () => ({ czekaDo: new Date(Date.now() + SPR_ILE).toISOString(), nieDotarlo: false });
  /* jeden zbiór zleceń do sprawdzenia w zapisie: zlecenia z listy i wszystkie szkice (także te z jobId), bez duplikatów po numerze zlecenia */
  const zebranie = (s, pred) => { const lista = new Map(), add = (v, cel) => { if (pred(v)) lista.set(Number(v.id), { v, cel }); }; (s.jobs || []).forEach(j => add(j.reactive?.vantify, 'reactive/job/' + j.id)); Object.values(s.reactiveDrafts || {}).forEach(d => add(d?.vantify, d?.jobId ? 'reactive/job/' + d.jobId : 'reactive/draft/' + d?.draftId)); return lista; };
  /* co już jest w Vantify (Grzegorz 26/11/2026: wysłane = zablokowane, szare, „✓ w Vantify, godzina”): godziny wysłania
     { zlecenie, zdjecia: { idZdjęcia: czas }, notatki: { done, rec, info, final: czas } } – czas ISO albo brak */
  function wyslane(d) {
    const v = d?.vantify || {}, p = v.photos || {}, zd = {}, n = {};
    if (!v.id) return { zlecenie: '', zdjecia: zd, notatki: n };
    (p.ids || []).forEach((id, i) => { if (id && (p.hrefs || [])[i]) zd[id] = (p.at || {})[id] || v.at || ''; });
    for (const k of ['done', 'rec', 'info', 'final']) if (v.notes?.[k]?.at) n[k] = v.notes[k].at;
    return { zlecenie: v.at || '', zdjecia: zd, notatki: n };
  }
  /* przycisk „Zamknij w Vantify” w zakładce Zamknięcie: { tekst, rx, ton } – ton: '' zwykły, 'off' przygaszony, 'done' zielony ✓, 'go' główny, 'czeka' kółko (apka sprawdza w tle, czy pliki dotarły) */
  function przyciski(d, L) {
    const s = state(d), v = d?.vantify || {}, b = (tekst, rx, ton) => ({ tekst, rx, ton: ton || '' });
    const open = s === 'none' || s === 'pending' ? b(L('Załóż w Vantify', 'Create in Vantify'), 'vt-open', s === 'pending' ? 'off' : 'go') : photosMissing(d) ? (sprawdza(v) ? b(L('Sprawdzam w Vantify…', 'Checking Vantify…'), 'vt-check', 'czeka') : b('⚠ Vantify #' + v.id + ' · ' + L('zdjęcia ', 'photos ') + (v.photos.seen || []).length + '/' + v.photos.hrefs.length + L(' – nie dotarły, stuknij, żeby wysłać jeszcze raz', ' – not arrived, tap to send again'), 'vt-check', 'off')) : b('✓ Vantify #' + v.id, 'vt-check', 'done');
    /* jeden przycisk w Zamknięciu, napis ze stanu (Grzegorz 27/11/2026): bot włączony → najpierw Job Sheet do Vantify, potem czeka na zatwierdzenie
       i zamyka bot; bot wyłączony na tym zleceniu → „Wyślij Job Sheet i zamknij” po zatwierdzeniu */
    const bot = !d?.botOff, sh = !!v.sheet?.href && v.sheet.seen !== false;
    /* Job Sheet wysłany, a jeszcze niewidoczny: kółko, póki apka sprawdza; potem ⚠ i stuknięcie wysyła jeszcze raz */
    if (s === 'approval' && v.sheet?.href && v.sheet.seen === false) return { open, close: sprawdza(v) ? b(L('Sprawdzam w Vantify…', 'Checking Vantify…'), 'vt-check', 'czeka') : b(L('⚠ Job Sheet nie dotarł – stuknij, żeby wysłać jeszcze raz', '⚠ Job Sheet did not arrive – tap to send again'), 'vt-sheet', 'go') };
    const close = s === 'none' || s === 'pending' ? b(L('Zamknij w Vantify', 'Close in Vantify'), 'vt-close', 'off') : s === 'approval' ? (sh ? b(L('✓ Job Sheet w Vantify · czeka na zatwierdzenie', '✓ Job Sheet in Vantify · awaiting approval'), 'vt-check', 'off') : bot ? b(L('Wyślij Job Sheet do Vantify', 'Send Job Sheet to Vantify'), 'vt-sheet', 'go') : b(L('Czeka na zatwierdzenie', 'Awaiting approval'), 'vt-check', 'off')) : s === 'open' ? b(sh ? L('Zamknij w Vantify', 'Close in Vantify') : L('Wyślij Job Sheet i zamknij', 'Send Job Sheet and close'), 'vt-close', 'go') : s === 'closed' ? b(L('✓ Zamknięte w Vantify', '✓ Closed in Vantify'), 'vt-check', 'done') : s === 'nofile' ? b(L('⚠ Brak pliku w Vantify', '⚠ No file in Vantify'), 'vt-check', 'off') : b(L('Zamknij w Vantify', 'Close in Vantify'), 'vt-close', 'go');
    return { open, close };
  }
  function why(r, L) {
    const c = r?.code || r?.status || '';
    if (r?.status === 'login' || c === 'login') return L('Logowanie do Vantify wygasło. Zaloguj się w Ustawienia → Vantify i spróbuj jeszcze raz.', 'Your Vantify sign-in has expired. Sign in in Settings → Vantify and try again.');
    if (c === 'net') return L('Brak odpowiedzi z Vantify. Sprawdź w Vantify, czy zlecenie nie zmieniło się, zanim spróbujesz znowu.', 'No answer from Vantify. Check in Vantify whether the job changed before you try again.');
    return L('Vantify nie przyjął: ', 'Vantify did not accept it: ') + (r?.msg || c) + (r?.step ? ' (' + r.step + ')' : '');
  }
  /* wynik zakładania w okienku Ionic, które zostaje do zamknięcia (Grzegorz 21/11/2026: „nie ma jak w apce sprawdzić, czy poszło”);
     okienko ze szkieletu (moduly/szkielet, OESTOkna.komunikat = ion-alert), bez własnego HTML. Pasek na dole mówi to samo. */
  /* wynik w wierszach (Grzegorz 27/11/2026): tresc = [{ etykieta, tekst, uwaga }] → okienko WynikVantify; tekst = zwykły komunikat */
  const wynik = (tytul, tresc) => Array.isArray(tresc) && w.OESTCzesci?.okno ? w.OESTCzesci.okno('WynikVantify', { dane: () => ({ wiersze: tresc }) }, { tytul, ok: 'OK', anuluj: false }).catch(() => {})/* blad-ok: the message bar shows the same result */ : Array.isArray(tresc) ? wynik(tytul, tresc.map(r => r.etykieta + ': ' + r.tekst).join('\n')) : w.OESTOkna?.komunikat ? w.OESTOkna.komunikat({ tytul, tresc, przyciski: [{ text: 'OK', role: 'ok' }] }).catch(() => {})/* blad-ok: the message bar shows the same result */ : Promise.resolve();
  /* kółko „łączę z Vantify” na czas każdego zapytania wywołanego stuknięciem (Grzegorz 27/11/2026: „długo trwało, wyglądało jak zwis”) –
     jedno kółko apki (moduly/ladowanie, ion-loading); odczyt w tle (odswiez) bez kółka */
  /* zadanie wprost do serwera Vantify (Grzegorz 29/11/2026 „Tak”: bez strony Vantify w tle): przebieg w vantify-akcje.js (OESTVantifyAkcje.run),
     każde zapytanie przez telefon (VantifyPlugin.request – logowanie i klucz tylko w telefonie) */
  /* stuknięcie idzie pierwsze (Grzegorz 03/12/2026 „Tak”: „trwa strasznie długo”): telefon wysyła zapytania do Vantify po jednym, w jednej kolejce,
     więc odczyt w tle (odswiez – statusy otwartych zleceń po każdym powrocie do apki) czeka przed każdym swoim zapytaniem, dopóki trwa akcja ze stuknięcia */
  let stukniete = 0, czekaTlo = [];
  async function wolne() { while (stukniete) await new Promise(r => czekaTlo.push(r)); }
  async function act(P, a, tlo) {
    const K = !tlo && w.OESTLadowanie;
    if (!tlo) stukniete++;
    if (K) K.show(w.OESTT ? w.OESTT('Łączę z Vantify…', 'Connecting to Vantify…') : 'Vantify…');
    const http = async (method, url, body, form) => { if (tlo) await wolne(); return P.request({ method, url, ...(body ? { body } : {}), ...(form ? { form } : {}) }); };
    try { return await w.OESTVantifyAkcje.run({ site: SITE, ...a }, await wzory(P), http); } catch (e) { return { status: 'error', code: e?.code || e?.message || 'error' }; } finally { if (K) K.hide(); if (!tlo && !--stukniete) czekaTlo.splice(0).forEach(r => r()); }
  }
  async function wzory(P) { try { return await P.wzory(); } catch (e) { return {}; } }

  /* Summary do Vantify z karty – jedno miejsce dla okna „Załóż zlecenie” i podglądu pod nazwą zadania (Grzegorz 27/11/2026: „mogłaby od razu tłumaczyć”) */
  async function nazwaEn(x, d) {
    /* miejsce: budynek i piętro z listy (już po angielsku), opis miejsca wpisany ręcznie – tłumaczony (przegląd Codex #146) */
    const roomEn = String(d.room || '').trim() ? await x.english(String(d.room).trim(), '') : '', K = x.kreator, ks = K && K.fromDraft(d, roomEn);
    /* kreator opisu (PROD-039): Summary z wyborów (już po angielsku); bez kreatora i bez nazwy: Summary proponuje Gemma z info na start (Grzegorz 25/11/2026) */
    let sum = ks ? K.summary(ks) : String(d.title || d.problem || '').trim() ? await x.english(d.title || d.problem || '', '') : x.summary ? await x.summary(d.note || '') : '';
    /* z szablonu (Templates): „Firmware update – Tower A, Flat 2606” – nazwa szablonu i miejsce z karty (Grzegorz 27/11/2026) */
    if (d.szablon && sum) { const lv = String(d.level || ''), m = [d.building, d.flat ? 'Flat ' + d.flat : /^\d/.test(lv) ? 'Level ' + lv : lv].filter(Boolean).join(', '); if (m) sum += ' – ' + m; }
    return { roomEn, K, ks, sum };
  }
  async function open(x) {
    const { draft: d, L } = x, P = plugin();
    if (state(d) !== 'none' && state(d) !== 'pending') return check(x);
    if (!P) return x.message(L('Vantify działa w aplikacji na telefonie.', 'Vantify works in the phone app.'));
    /* poprzednie zakładanie bez odpowiedzi (przegląd Codex #146): zlecenie mogło powstać – najpierw sprawdzić w Vantify */
    if (state(d) === 'pending' && !await ask({ title: 'Open Vantify', text: L('Poprzednie zakładanie (', 'The previous attempt (') + new Date(d.vantify.at).toLocaleString('en-GB') + L(') nie dostało odpowiedzi z Vantify i zlecenie mogło już powstać: „', ') got no answer from Vantify and the job may already exist: “') + (d.vantify.summary || '') + L('”. Sprawdź najpierw listę zleceń w Vantify. Założyć nowe mimo to?', '”. Check the job list in Vantify first. Create a new one anyway?'), ok: L('Załóż mimo to', 'Create anyway'), cancel: L('Wróć', 'Back') })) return;
    x.message(L('Tłumaczę na angielski…', 'Translating to English…'));
    const { roomEn, K, ks, sum } = await nazwaEn(x, d), body = await x.english('start', d.note || '');
    /* piętro z napisem jak w kreatorze (K.where): „Level 20”, nie gołe „20” (Grzegorz 21/11/2026) */
    const lvl = String(d.level || ''), where = [d.building, /^\d/.test(lvl) ? 'Level ' + lvl : lvl, d.flat ? 'Flat ' + d.flat : '', roomEn].filter(Boolean).join(', ');
    /* kreator opisu (PROD-039): Summary i opis zlecenia z wyborów (już po angielsku), info na start dopisane pod spodem */
    /* bez kreatora i bez nazwy: Summary proponuje Gemma z info na start (Grzegorz 25/11/2026); do poprawy w oknie poniżej */
    /* miejsce na początku opisu (Grzegorz 26/11/2026: Vantify nie przyjmuje własnej lokalizacji) – tylko to, co wpisane na karcie */
    const desc = [where.split(', ').join(' · '), ks ? K.request(ks) : '', body].filter(Boolean).join('\n');
    /* priorytet do wyboru (Grzegorz 20/11/2026: dłuższy termin niż P5, żeby zlecenie nie było zaległe, zanim Josh zatwierdzi);
       lista z Vantify tego samego rodzaju co priorytet ze wzoru, domyślnie ostatnio wybrany. Pierwszy raz (bez wzoru) – wybór w oknie Vantify */
    const W = await wzory(P), pr = W.create ? await prioList(P, x) : null, last = x.lastPriority ? x.lastPriority() : '', jg = W.create ? await groupList(P, x) : null, lastG = x.lastGroup ? x.lastGroup() : '';
    /* Job Group z szablonu (Templates: Firmware update → Electrical, Generator → Generator; Grzegorz 27/11/2026) przed ostatnio użytą */
    const pickG = jg && jg.list.length ? ((x.grupa && jg.list.find(g => g.name.toLowerCase() === x.grupa.toLowerCase())) || jg.list.find(g => g.href === lastG) || jg.list.find(g => g.href === jg.current) || jg.list[0]).href : '';
    const pick = pr && pr.list.length ? (pr.list.find(p => p.href === last) || pr.list.find(p => p.href === pr.current) || pr.list[0]).href : '';
    /* zdjęcia przed zebrane przed oknem i przed zapisem „zakładam”: brak zdjęcia = błąd, karta zostaje bez zmian (przegląd Codex #166) */
    const files = x.photos ? await x.photos('before') : [];
    if (!w.OESTNarzedzia?.esc) return x.message(L('Moduł narzędzi apki jest niedostępny – nie mogę pokazać okna Vantify.', 'The app tools module is unavailable – I cannot show the Vantify window.'));
    const node = document.createElement('div');
    /* zdjęcia przed idą razem z opisem (Grzegorz 20/11/2026: „przy zakładaniu zdjęcie i opis, Job Sheet po wykonaniu”) */
    const nBefore = files.length;
    node.innerHTML = '<label class="field"><span>Summary</span><input class="rx-vt-sum" maxlength="250" value="' + esc(sum) + '"></label><label class="field"><span>Description</span><textarea class="rx-vt-desc rx-info-t" rows="6">' + esc(desc) + '</textarea></label>' + (pick ? '<label class="field"><span>' + esc(L('Priorytet', 'Priority')) + '</span><select class="rx-vt-prio">' + pr.list.map(p => '<option value="' + esc(p.href) + '"' + (p.href === pick ? ' selected' : '') + '>' + esc(p.name + (p.label ? ' – ' + p.label : p.days ? ' – ' + p.days + L(' dni', ' days') : '')) + '</option>').join('') + '</select></label>' : '') + (pickG ? '<label class="field"><span>Job Group</span><select class="rx-vt-group">' + jg.list.map(g => '<option value="' + esc(g.href) + '"' + (g.href === pickG ? ' selected' : '') + '>' + esc(g.parent ? g.parent + ' › ' + g.name : g.name) + '</option>').join('') + '</select></label>' : '') + '<p class="rx-sub rx-vt-photos">' + esc(nBefore ? L('Zdjęcia przed: ', 'Before photos: ') + nBefore : L('Brak zdjęć', 'No photos')) + '</p>';
    x.message('');
    if (!await ask({ title: 'Open Vantify', node, ok: L('Załóż zlecenie', 'Create the job'), cancel: L('Wróć', 'Back') })) return;
    const summary = node.querySelector('.rx-vt-sum').value.trim(), description = node.querySelector('.rx-vt-desc').value.trim();
    const prioEl = node.querySelector('.rx-vt-prio'), priority = prioEl ? prioEl.value : '', prioName = prioEl ? prioEl.selectedOptions[0]?.textContent || '' : '';
    const grEl = node.querySelector('.rx-vt-group'), jobgroup = grEl ? grEl.value : '', groupName = grEl ? grEl.selectedOptions[0]?.textContent || '' : '';
    if (!summary || !description) return x.message(L('Summary i Description nie mogą być puste.', 'Summary and Description cannot be empty.'));
    if (!W.create) {
      await ask({ title: 'Open Vantify', text: L('Pierwszy raz: załóż zlecenie w oknie Vantify, jak zwykle. Summary i Description są gotowe do skopiowania (przyciski u góry), zdjęcie przed dodaj przy Upload. Apka zapamięta ustawienia i numer zlecenia, a następne założy sama.', 'First time: create the job in the Vantify window as usual. Summary and Description are ready to copy (buttons at the top); add the before photo at Upload. The app remembers the settings and the job number and creates the next ones by itself.'), alert: true });
      let r; try { r = await P.open({ lang: L('pl', 'en'), hash: '#/user/jobs/add//site', summary, description }); } catch (e) { return x.message(why({ code: e?.code || e?.message }, L)); }
      const ev = (r?.events || []).filter(e => e.op === 'create' && e.id).pop();
      if (!ev) return x.message(L('Nie widzę nowego zlecenia w Vantify. Jeśli je założyłeś, wpisz numer w ⋮ albo spróbuj jeszcze raz.', 'I do not see a new job in Vantify. If you created it, try again.'));
      /* w oknie Grzegorz mógł poprawić tekst – zapisz Summary z Vantify (przegląd Codex #146); bez odczytu: puste = bez porównania */
      const id = Number(ev.id), st = await act(P, { op: 'status', ids: [id] }), j = st.status === 'ok' ? (st.jobs || [])[0] : null;
      return saved(x, { id, status: j && !j.error && j.status || 'approval_pending', summary: j && !j.error ? j.summary || '' : '' });
    }
    /* zapis „zakładam” przed wysłaniem: przy braku odpowiedzi karta pamięta, że zlecenie mogło powstać (przegląd Codex #146) */
    x.draft.vantify = { pending: true, summary, at: new Date().toISOString() }; await x.persist(); x.render();
    x.message(L('Zakładam zlecenie w Vantify…', 'Creating the job in Vantify…'));
    const r = await act(P, { op: 'create', summary, description, files, ...(priority ? { priority } : {}), ...(jobgroup ? { jobgroup } : {}) });
    if (r.status === 'ok' && r.id) {
      /* zdjęcia sprawdzone przy zleceniu po założeniu; wynik zostaje na karcie – brak = „⚠”, stuknięcie sprawdza znowu i dosyła (przegląd Codex #166) */
      /* adres pliku powiązany z identyfikatorem zdjęcia na karcie (ids), nie z pozycją na liście (przegląd Codex #167) */
      const photos = files.length ? { hrefs: Array.isArray(r.hrefs) ? r.hrefs : [], seen: Array.isArray(r.seenHrefs) ? r.seenHrefs : [], ids: files.map(f => f.id) } : null;
      await saved(x, { id: r.id, status: r.job?.status || 'approval_pending', summary: r.job?.summary || summary, ...(priority ? { priority, priorityName: prioName } : {}), ...(jobgroup ? { jobgroup, groupName } : {}), ...(photos ? { photos } : {}), startNote: String(x.draft.note || '') });
      const miss = photos ? photosMissing(x.draft) : 0;
      if (miss) { x.draft.vantify = { ...x.draft.vantify, ...czekaj() }; await x.persist(); x.render(); pilnuj(SPR_CO); licz().catch(() => {})/* blad-ok: background refresh keeps the last count */; }
      const wiersze = [{ etykieta: L('Numer zlecenia', 'Job number'), tekst: '#' + r.id }, { etykieta: 'Summary', tekst: r.job?.summary || summary }, { etykieta: 'Status', tekst: L('Czeka na zatwierdzenie (Pending Approval)', 'Awaiting approval (Pending Approval)') }];
      if (photos) wiersze.push({ etykieta: L('Zdjęcia przed przy zleceniu', 'Before photos on the job'), tekst: (miss ? photos.seen.length : photos.hrefs.length) + '/' + photos.hrefs.length + (miss ? (r.photoError ? ' – Vantify: ' + r.photoError : L(' – sprawdzam w Vantify, czy dotarły; dam znać', ' – checking Vantify whether they arrived; I will let you know')) : ''), uwaga: !!(miss && r.photoError) });
      const done = wynik(L('Założone w Vantify', 'Created in Vantify'), wiersze);
      if (photos && photosMissing(x.draft) && r.photoError) x.message(L('Założone w Vantify #', 'Created in Vantify #') + r.id + L(', ale Vantify nie przyjął zdjęcia (', ', but Vantify did not accept a photo (') + r.photoError + L('). Sprawdzam, co dotarło – dam znać.', '). Checking what arrived – I will let you know.'));
      return done;
    }
    /* błąd przy wysyłce zdjęć (przed zakładaniem) = zlecenie na pewno nie powstało */
    if (r.step === 'upload') { delete x.draft.vantify; await x.persist(); x.render(); }
    /* pewne „nie założono”: brak wzoru, wygasłe logowanie albo odmowa Vantify (HTTP 4xx) – wtedy karta wraca do „Open Vantify” */
    const sure = r.step === 'upload' || r.status === 'nowzor' || r.status === 'login' || /^http4\d\d$/.test(r.code || '');
    if (sure) { delete x.draft.vantify; await x.persist(); x.render(); }
    x.message(why(r, L));
    /* pewne „nie założono” = NIE założone; brak odpowiedzi = nie wiadomo (zasada: nigdy nie udawać wysyłki) */
    return wynik(sure ? L('NIE założone w Vantify', 'NOT created in Vantify') : L('Nie wiem, czy założone', 'Not sure if created'), sure ? why(r, L) : why(r, L) + L(' Zlecenie mogło powstać – sprawdź listę zleceń w Vantify, zanim spróbujesz znowu.', ' The job may exist – check the job list in Vantify before you try again.'));
  }
  /* Update (Grzegorz 26/11/2026): w zakładce Zdjęcia i Notatki ten sam przycisk i ten sam podgląd przed wysyłką (czesci/PodgladUpdate.vue);
     wysyła tylko to, czego jeszcze nie ma w Vantify. Najpierw świeży odczyt: zamknięte albo inna nazwa = nic nie wysyła. */
  const UPDATE_TEXT = 'Works completed. Please approve so the job can be closed.';
  /* notatka z rekomendacją zawsze z nagłówkiem w pierwszej linii (Grzegorz 26/11/2026: „zawsze nad tym recommendation”, wpisuje tak ręcznie w Vantify) */
  const UPDATE_HEAD = 'Update:';
  const REC_HEAD = 'Recommendation:', recText = t => { t = String(t || '').trim(); return !t || t.toLowerCase().startsWith(REC_HEAD.toLowerCase()) ? t : REC_HEAD + '\n' + t; };
  /* Dodatkowe informacje (Grzegorz 27/11/2026): osobna wiadomość po rekomendacji, z nagłówkiem jak rekomendacja */
  const INFO_HEAD = 'Additional information:', infoText = t => { t = String(t || '').trim(); return !t || t.toLowerCase().startsWith(INFO_HEAD.toLowerCase()) ? t : INFO_HEAD + '\n' + t; };
  /* podgląd przed wysyłką: { wiadomosci: [{ id, etykieta, tekst }], zdjecia: [{ url, tytul }] } → poprawione wiadomości albo null (Wróć) */
  async function podglad(x, tytul, dane) {
    const C = w.OESTCzesci; if (!C?.okno) return null;
    const stan = { wiadomosci: (dane.wiadomosci || []).map(m => ({ ...m })), zdjecia: dane.zdjecia || [], etZdjecia: x.L('Zdjęcia do wysłania', 'Photos to send') };
    const r = await C.okno('PodgladUpdate', { dane: () => stan, akcja: (n, i, v) => { if (n === 'tekst' && stan.wiadomosci[i]) stan.wiadomosci[i].tekst = String(v == null ? '' : v); } }, { tytul, ok: x.L('Wyślij', 'Send'), anuluj: x.L('Wróć', 'Back') }).catch(() => null)/* blad-ok: a failed preview counts as cancel, nothing is sent */;
    return r && r.ok ? stan.wiadomosci : null;
  }
  /* świeży odczyt przed wysyłką: zlecenie zamknięte albo inna nazwa w Vantify = null (nic nie wysyłamy) */
  async function fresh(x, P) {
    const { L } = x, v = x.draft.vantify;
    x.message(L('Sprawdzam w Vantify…', 'Checking Vantify…'));
    const st = await act(P, { op: 'status', ids: [v.id] }), j = st.status === 'ok' ? (st.jobs || [])[0] : null;
    if (!j || j.error) { x.message(why(j?.error ? { code: j.error } : st, L)); return null; }
    await update(x, j);
    if (j.final) { x.message('Vantify #' + v.id + ': ' + label(j, L) + L('. Nic nie wysłałem.', '. Nothing was sent.')); return null; }
    if (v.summary && String(j.summary || '').trim() !== v.summary.trim()) { x.message(L('W Vantify zlecenie ma inną nazwę: „', 'In Vantify the job has a different name: “') + (j.summary || '') + L('”. Nic nie wysłałem.', '”. Nothing was sent.')); return null; }
    return j;
  }
  /* Update w zakładce Zdjęcia: zdjęcia przed i po, których nie ma jeszcze w Vantify (po id zdjęcia z karty) */
  async function zdjecia(x) {
    const { draft: d, L } = x, P = plugin(), v = d.vantify;
    if (!v?.id) return x.message(L('Najpierw „Załóż w Vantify” w zakładce Zlecenie.', 'First “Create in Vantify” on the Job tab.'));
    if (!P) return x.message(L('Vantify działa w aplikacji na telefonie.', 'Vantify works in the phone app.'));
    const done = wyslane(d).zdjecia, all = [...await x.photos('before'), ...await x.photos('after')], files = all.filter(f => !done[f.id]);
    if (!files.length) return x.message(L('Wszystkie zdjęcia są już w Vantify.', 'All photos are already in Vantify.'));
    if (!await podglad(x, 'Update #' + v.id, { zdjecia: files.map(f => ({ url: 'data:' + f.type + ';base64,' + f.b64, tytul: f.title })) })) return x.message('');
    if (!await fresh(x, P)) return;
    x.message(L('Wysyłam zdjęcia do Vantify…', 'Sending the photos to Vantify…'));
    const p = v.photos || { hrefs: [], seen: [], ids: [] }, r = await act(P, { op: 'attach', id: v.id, files, known: p.hrefs || [] }), sent = Array.isArray(r.sent) ? r.sent : [];
    /* odczyt po wysyłce sprawdza wszystkie wysłane zdjęcia (p.hrefs), nie tylko widziane wcześniej (Grzegorz 05/12/2026) */
    /* zapis tylko zdjęć z adresem w Vantify; błąd w trakcie = wysłane zostają zapisane, żeby następny Update ich nie dublował */
    const now = new Date().toISOString(), ids = (p.ids || []).slice(), hrefs = (p.hrefs || []).slice(), at = { ...(p.at || {}) };
    files.forEach((f, k) => { if (sent[k]) { ids.push(f.id); hrefs.push(sent[k]); at[f.id] = now; } });
    x.draft.vantify = { ...x.draft.vantify, photos: { ...p, ids, hrefs, at, seen: Array.isArray(r.seenHrefs) ? r.seenHrefs : p.seen || [] } }; await x.persist(); x.render();
    if (r.status !== 'ok') return x.message(why(r, L) + (sent.filter(Boolean).length ? L(' Wysłane: ', ' Sent: ') + sent.filter(Boolean).length + '/' + files.length : ''));
    if (photosMissing(x.draft)) return czekajNaPliki(x, L('Zdjęcia wysłane. Sprawdzam w Vantify, czy dotarły – dam znać.', 'Photos sent. Checking Vantify whether they arrived – I will let you know.'));
    ok(x, L('✓ Zdjęcia w Vantify #', '✓ Photos on Vantify #') + v.id + ': ' + sent.filter(Boolean).length + '.');
  }
  /* Update w zakładce Notatki: Co zrobione, Rekomendacja i Dodatkowe informacje (gdy wpisane) i na końcu zawsze prośba o zatwierdzenie – osobne wiadomości.
     Każda zapisana na karcie PRZED wysyłką (sentAt); zgubiona odpowiedź = następny Update najpierw sprawdza, czy jest przy zleceniu. */
  async function notatki(x) {
    const { draft: d, L } = x, P = plugin(), v = d.vantify;
    if (!v?.id) return x.message(L('Najpierw „Załóż w Vantify” w zakładce Zlecenie.', 'First “Create in Vantify” on the Job tab.'));
    if (!P) return x.message(L('Vantify działa w aplikacji na telefonie.', 'Vantify works in the phone app.'));
    const n = v.notes || {}, msgs = [], et = { done: L('Co zrobione', 'Work done'), rec: L('Rekomendacja', 'Recommendation'), info: L('Dodatkowe informacje', 'Additional information'), final: L('Prośba o zatwierdzenie', 'Approval request') };
    x.message(L('Tłumaczę na angielski…', 'Translating to English…'));
    const hasDone = !!String(d.endNote || '').trim() || !!await x.english('end', '', true), hasRec = !!String(d.recNote || '').trim() || !!await x.english('rec', '', true), hasInfo = !!String(d.infoNote || '').trim() || !!await x.english('info', '', true);
    /* ids: notatki zawarte w tej wiadomości – tylko one dostają „w Vantify” (próba bez odpowiedzi = ten sam tekst i te same notatki, przegląd Codex #282) */
    const ids = async (k, ui) => n[k]?.sentAt && !n[k]?.at && Array.isArray(n[k].ids) ? n[k].ids : x.notyIds ? await x.notyIds(ui) : [];
    if (!n.done?.at && hasDone) msgs.push({ id: 'done', ids: await ids('done', 'end'), etykieta: et.done, tekst: n.done?.text || await x.english('end', d.endNote || '') });
    if (!n.rec?.at && hasRec) msgs.push({ id: 'rec', ids: await ids('rec', 'rec'), etykieta: et.rec, tekst: recText(n.rec?.text || await x.english('rec', d.recNote || '')) });
    if (!n.info?.at && hasInfo) msgs.push({ id: 'info', ids: await ids('info', 'info'), etykieta: et.info, tekst: infoText(n.info?.text || await x.english('info', d.infoNote || '')) });
    /* notatki dopisane po wysłaniu rubryki (Grzegorz 05/12/2026): osobna wiadomość, przy Co zrobione z „Update:”; prośba o zatwierdzenie drugi raz nie idzie */
    for (const [k, ui] of [['done', 'end'], ['rec', 'rec'], ['info', 'info']]) {
      if (!n[k]?.at || !x.nowe) continue;
      /* dopisek wysłany bez odpowiedzi (zapisany przed wysyłką): idzie ten sam tekst z tymi samymi notatkami, a odczyt przed wysyłką rozpozna, czy już jest */
      const czeka = n.dop?.[k]; if (czeka?.text) { msgs.push({ id: k, dopisek: czeka.ids || [], etykieta: et[k] + ' – Update', tekst: czeka.text }); continue; }
      const nowe = await x.nowe(ui); if (!nowe.length) continue;
      const t = []; for (const q of nowe) t.push(String(q.en || await x.english(q.pl || '')).trim());
      const body = t.filter(Boolean).join('\n'); if (!body) continue;
      msgs.push({ id: k, dopisek: nowe.map(q => q.id), etykieta: et[k] + ' – Update', tekst: k === 'done' ? UPDATE_HEAD + '\n' + body : body });
    }
    if (!n.final?.at && (n.done?.at || msgs.some(m => m.id === 'done'))) msgs.push({ id: 'final', etykieta: et.final, tekst: n.final?.text || UPDATE_TEXT });
    x.message('');
    if (!msgs.length) return x.message(n.final?.at ? L('Wszystkie notatki są już w Vantify.', 'All notes are already in Vantify.') : L('Najpierw wpisz albo nagraj „Co zrobione”.', 'First type or record “Work done”.'));
    const list = (await podglad(x, 'Update #' + v.id, { wiadomosci: msgs.map(({ dopisek, ids, ...m }) => m) }))?.map((m, i) => ({ ...m, dopisek: msgs[i]?.dopisek, ids: msgs[i]?.ids }));
    if (!list) return;
    if (list.some(m => !String(m.tekst || '').trim())) return x.message(L('Wiadomość nie może być pusta.', 'The message cannot be empty.'));
    if (!await fresh(x, P)) return;
    const save = async (id, o) => { x.draft.vantify = { ...x.draft.vantify, notes: { ...(x.draft.vantify.notes || {}), [id]: o } }; await x.persist(); x.render(); };
    /* wysłana wiadomość: rubryka zapisana z godziną, a jej notatki w okienku Notatki dostają znacznik „w Vantify” (bez poprawiania i usuwania) */
    const dop = async (k, o) => { const d = { ...((x.draft.vantify.notes || {}).dop || {}) }; if (o) d[k] = o; else delete d[k]; await save('dop', d); };
    const done = async (m, o) => { if (!m.dopisek) await save(m.id, { ...o, ...(m.ids ? { ids: m.ids } : {}) }); else await dop(m.id, null); if (x.oznacz && m.id !== 'final') await x.oznacz(m.id === 'done' ? 'end' : m.id, m.dopisek || m.ids || []); };
    let juz = 0;
    for (const m of list) {
      const text = m.id === 'rec' ? recText(m.tekst) : m.id === 'info' ? infoText(m.tekst) : String(m.tekst).trim(), prev = m.dopisek ? null : (x.draft.vantify.notes || {})[m.id];
      /* przed każdą wysyłką odczyt wiadomości przy zleceniu (Grzegorz 05/12/2026: bez duplikatów): ten sam tekst już jest = ✓ i nie idzie drugi raz; zgubiona odpowiedź = sprawdzamy tekst poprzedniej próby */
      x.message(L('Sprawdzam, czy jest już w Vantify: ', 'Checking whether it is already in Vantify: ') + m.etykieta + '…');
      let byl = false;
      for (const t of [...new Set([text, prev?.sentAt && !prev.at ? prev.text : ''].filter(Boolean))]) {
        const c = await act(P, { op: 'status', ids: [v.id], messageText: t }), j2 = c.status === 'ok' ? (c.jobs || [])[0] : null;
        if (j2 && !j2.error && j2.messageSeen === true) { await done(m, { ...(prev || {}), text: t, sentAt: prev?.sentAt || new Date().toISOString(), at: new Date().toISOString() }); byl = true; break; }
        if (!j2 || j2.error || j2.messageSeen !== false) return x.message(L('Nie udało się odczytać wiadomości przy zleceniu – spróbuj później.', 'Could not read the messages on the job – try later.'));
      }
      if (byl) { juz++; continue; }
      if (!m.dopisek) await save(m.id, { text, sentAt: new Date().toISOString(), ...(m.ids ? { ids: m.ids } : {}) }); else await dop(m.id, { text, ids: m.dopisek, sentAt: new Date().toISOString() });
      x.message(L('Dodaję notatkę: ', 'Adding the note: ') + m.etykieta + '…', text);
      const r = await act(P, { op: 'update', id: v.id, text, summary: v.summary || '', anyStatus: true });
      if (r.status === 'nowzor' && r.built) {
        /* wbudowany wzór odrzucony przez Vantify (4xx): okno Vantify z tekstem do skopiowania, apka uczy się i następne wysyła sama */
        await ask({ title: 'Update', text: L('Pierwszy raz: dodaj wiadomość do zlecenia w oknie Vantify, jak zwykle. Tekst jest gotowy do skopiowania (przycisk u góry). Apka zapamięta, jak to zrobiłeś, a następne wyśle sama.', 'First time: add a message to the job in the Vantify window as usual. The text is ready to copy (button at the top). The app remembers how you did it and sends the next ones by itself.'), alert: true });
        try { await P.open({ lang: L('pl', 'en'), hash: jobHash(v.id, 'status'), text }); } catch (e) { return x.message(why({ code: e?.code || e?.message }, L)); }
        const c = await act(P, { op: 'status', ids: [v.id], messageText: text }), j2 = c.status === 'ok' ? (c.jobs || [])[0] : null;
        if (!(j2 && !j2.error && j2.messageSeen === true)) return x.message(L('Nie widzę wiadomości przy zleceniu w Vantify. Stuknij Update, żeby sprawdzić znowu.', 'I do not see the message on the job in Vantify. Tap Update to check again.'));
        await done(m, { text, sentAt: new Date().toISOString(), at: new Date().toISOString() });
        return notatki(x);
      }
      if (r.status === 'differs' || r.status === 'nowzor') { if (!m.dopisek) await save(m.id, prev || null); if (r.job) await update(x, r.job); return x.message(r.why === 'summary' ? L('W Vantify zlecenie ma inną nazwę. Nic nie wysłałem.', 'In Vantify the job has a different name. Nothing was sent.') : 'Vantify #' + v.id + ': ' + label(r.job || {}, L) + L('. Nie wysłane.', '. Not sent.')); }
      if (r.status !== 'ok') return x.message(why(r, L) + L(' Stuknij Update, żeby sprawdzić, czy doszło.', ' Tap Update to check whether it arrived.'));
      await done(m, { text, sentAt: new Date().toISOString(), at: new Date().toISOString(), seen: r.seen === true });
    }
    ok(x, L('✓ Notatki w Vantify #', '✓ Notes on Vantify #') + v.id + (juz ? L(' (już były: ', ' (already there: ') + juz + ')' : '') + '.');
  }
  /* lista priorytetów z Vantify raz na sesję apki; błąd = bez wyboru (zostaje priorytet ze wzoru), z krótką informacją */
  let prioCache = null;
  async function prioList(P, x) {
    if (prioCache) return prioCache;
    x.message(x.L('Pobieram priorytety z Vantify…', 'Getting priorities from Vantify…'));
    const r = await act(P, { op: 'priorities' });
    x.message(r.status === 'ok' ? '' : x.L('Nie udało się pobrać priorytetów – zostaje ostatni używany w Vantify.', 'Could not get the priorities – the one last used in Vantify stays.'));
    if (r.status !== 'ok' || !Array.isArray(r.list)) return null;
    return (prioCache = { current: r.current, list: r.list });
  }
  /* Job Group (Grzegorz 26/11/2026): jego częste grupy na górze (kolejność jak podał), pod nimi reszta alfabetycznie; lista raz na sesję */
  const CZESTE = ['Fabric', 'White goods', 'Safety', 'Residential', 'Reactive', 'Lighting', 'Mechanical', 'Landscape', 'HVAC', 'Generator', 'Fuel tank', 'Fire door', 'External maintenance', 'Environments', 'Fly tipping', 'Electrical', 'Drainage', 'Defects', 'Cleaning'].map(t => t.toLowerCase());
  let groupCache = null;
  function groupOrder(list) {
    const rank = g => { const a = CZESTE.indexOf(g.name.toLowerCase()), b = CZESTE.indexOf(g.parent.toLowerCase()); return a >= 0 ? a : b >= 0 ? b : CZESTE.length; };
    return list.slice().sort((a, b) => rank(a) - rank(b) || (a.parent + a.name).localeCompare(b.parent + b.name));
  }
  async function groupList(P, x) {
    if (groupCache) return groupCache;
    x.message(x.L('Pobieram Job Group z Vantify…', 'Getting Job Groups from Vantify…'));
    const r = await act(P, { op: 'jobgroups' });
    x.message(r.status === 'ok' ? '' : x.L('Nie udało się pobrać Job Group – zostaje ostatnia używana w Vantify.', 'Could not get the Job Groups – the one last used in Vantify stays.'));
    if (r.status !== 'ok' || !Array.isArray(r.list) || !r.list.length) return null;
    return (groupCache = { current: r.current, list: groupOrder(r.list) });
  }
  async function saved(x, v) {
    x.draft.vantify = { ...v, at: new Date().toISOString() };
    await x.persist(); x.render();
    if (x.draft.botOff && !await botZnacznik(x.draft)) x.message(x.L('Nie udało się zapisać na Dysku, że bot ma nie zamykać #', 'Could not save on Drive that the bot must not close #') + v.id + x.L(' – przełącz bota jeszcze raz.', ' – switch the bot again.'));
    ok(x, x.L('Założone w Vantify #', 'Created in Vantify #') + v.id + x.L('. Czeka na zatwierdzenie.', '. Awaiting approval.'));
  }
  /* sprawdź status teraz (stuknięcie w „Czeka na zatwierdzenie” albo w „✓ Vantify #nr”) */
  async function check(x) {
    const { draft: d, L } = x, P = plugin(), v = d.vantify;
    if (!v?.id) return;
    if (!P) return x.message(L('Vantify działa w aplikacji na telefonie.', 'Vantify works in the phone app.'));
    x.message(L('Sprawdzam w Vantify…', 'Checking Vantify…'));
    const nofile = state(d) === 'nofile' && v.sheetTitle, miss = photosMissing(d);
    const r = await act(P, { op: 'status', ids: [v.id], ...(nofile ? { fileTitle: v.sheetTitle } : {}), ...(miss ? { fileHrefs: v.photos.hrefs } : {}) }), j = r.status === 'ok' ? (r.jobs || [])[0] : null;
    if (!j || j.error) return x.message(why(j?.error ? { code: j.error } : r, L));
    await update(x, j, nofile || miss ? { ...(nofile ? { fileSeen: !!j.fileSeen } : {}), ...(miss ? { photos: { ...v.photos, seen: Array.isArray(j.seenHrefs) ? j.seenHrefs : v.photos.seen || [] } } : {}) } : null);
    /* lista plików nieodczytana = nie wiadomo, co jest – bez dosyłania (żeby nie dublować zdjęć), poprzedni stan zostaje */
    if (miss && !Array.isArray(j.seenHrefs)) return x.message('Vantify #' + v.id + ': ' + label(j, L) + L('. Nie udało się odczytać plików przy zleceniu – spróbuj później. Nic nie wysłałem.', '. Could not read the files on the job – try later. Nothing was sent.'));
    if (miss && sprawdza(v) && photosMissing(x.draft)) return ok(x, 'Vantify #' + v.id + ': ' + label(j, L) + L('. Zdjęcia jeszcze nie widać – sprawdzam dalej, dam znać.', '. The photos are not visible yet – still checking, I will let you know.'));
    if (miss && !brakPlikow(x.draft.vantify).length && v.czekaDo) { x.draft.vantify = { ...x.draft.vantify, czekaDo: null, nieDotarlo: false }; await x.persist(); x.render(); licz().catch(() => {})/* blad-ok: background refresh keeps the last count */; }
    if (miss) return photosAgain(x, P, j);
    ok(x, 'Vantify #' + v.id + ': ' + label(j, L) + (nofile ? (j.fileSeen ? L(', Job Sheet jest przy zleceniu.', ', the Job Sheet is on the job.') : L(', ale nadal nie widzę Job Sheet przy zleceniu – dodaj go w Vantify.', ', but I still do not see the Job Sheet on the job – add it in Vantify.')) : ''));
  }
  /* zdjęcia przed po ponownym sprawdzeniu: wszystkie są – koniec; brakuje – pytanie i dosłanie brakujących do tego samego numeru.
     Pierwszy raz (brak wzoru): okno Vantify na Files → Add z brakującym zdjęciem przy Upload; apka uczy się i kolejne dosyła sama. */
  async function photosAgain(x, P, j) {
    const { L } = x, v = x.draft.vantify, p = v.photos, left = photosMissing(x.draft), head = 'Vantify #' + v.id + ': ' + label(j, L);
    if (!left) return ok(x, head + L(', wszystkie zdjęcia przed i po są przy zleceniu.', ', all before and after photos are on the job.'));
    if (!await ask({ title: 'Vantify #' + v.id, text: L('Przy zleceniu widzę ', 'On the job I see ') + (p.seen || []).length + L(' z ', ' of ') + p.hrefs.length + L(' zdjęć przed i po. Dosłać brakujące (', ' before and after photos. Send the missing ones (') + left + L(')?', ')?'), ok: L('Dołącz zdjęcia', 'Attach photos'), cancel: L('Wróć', 'Back') })) return x.message(head);
    const all = x.photos ? [...await x.photos('before'), ...await x.photos('after')] : [];
    /* brakujące zdjęcie = to samo zdjęcie z karty (po identyfikatorze), adres zastępowany na swojej pozycji (przegląd Codex #167);
       zdjęcie usunięte z karty nie jest zastępowane innym – karta mówi, że go nie ma */
    const seen0 = p.seen || [], ids = Array.isArray(p.ids) && p.ids.length === p.hrefs.length ? p.ids : null;
    /* bez listy id nie wiadomo, które zdjęcie z karty jest które: to „nie umiem dopasować”, nie „zdjęcie zniknęło z karty” */
    if (!ids) return x.message(L('Nie mam listy zdjęć tego zlecenia – nie wiem, których zdjęć brakuje. Sprawdź zdjęcia przy zleceniu w Vantify.', 'I do not have the list of photos for this job – I cannot tell which photos are missing. Check the photos on the job in Vantify.'));
    const want = p.hrefs.map((h, i) => i).filter(i => !seen0.includes(p.hrefs[i])).map(i => ({ i, f: all.find(f => f.id === ids[i]) }));
    const use = want.filter(w => w.f), idx = use.map(w => w.i), files = use.map(w => w.f), hrefs = p.hrefs.slice(), lost = want.length - use.length;
    if (!files.length) return x.message(L('Brakujących zdjęć przed i po nie ma już na karcie – nie mam czego dosłać.', 'The missing before and after photos are no longer on the card – nothing to send.'));
    if (lost) x.message(L('Brakujących zdjęć nie ma już na karcie: ', 'Missing photos no longer on the card: ') + lost + L('. Dosyłam pozostałe.', '. Sending the rest.'));
    /* zapis na karcie: nowe adresy na pozycjach wysłanych zdjęć, widoczne = to, co Vantify pokazał w odczycie */
    const keep = async (sent, seen) => { sent.forEach((h, k) => { if (h) hrefs[idx[k]] = h; }); x.draft.vantify = { ...x.draft.vantify, photos: { ...p, hrefs, seen } }; await x.persist(); x.render(); };
    const done = () => photosMissing(x.draft) ? czekajNaPliki(x, L('Zdjęcia wysłane jeszcze raz. Sprawdzam w Vantify, czy dotarły – dam znać.', 'Photos sent again. Checking Vantify whether they arrived – I will let you know.')) : ok(x, L('✓ Wszystkie zdjęcia przed i po są przy zleceniu.', '✓ All before and after photos are on the job.'));
    /* okno Vantify tylko wtedy, gdy Vantify odrzucił dodanie pliku wzorem wbudowanym z zapisu 18/11 (Grzegorz 20/11/2026: bez nauki w oknie) */
    const inWindow = async r0 => {
      await ask({ title: 'Vantify #' + v.id, text: L('Vantify nie przyjął zdjęcia wysłanego z apki (', 'Vantify did not accept the photo sent from the app (') + (r0.msg || r0.code || '') + L('). Dodaj je w oknie Vantify (Files → Add) – przy Upload apka poda brakujące zdjęcie. Apka zapamięta, jak to zrobiłeś.', '). Add it in the Vantify window (Files → Add) – at Upload the app offers the missing photo. The app remembers how you did it.'), alert: true });
      let r; try { r = await P.open({ lang: L('pl', 'en'), hash: jobHash(v.id, 'files/add'), fileB64: files[0].b64, fileName: files[0].name }); } catch (e) { return x.message(why({ code: e?.code || e?.message }, L)); }
      /* zdarzenie z okna: „numer|adres dodanego pliku”; bez adresu nie wiadomo, co dodano – karta bez zmian */
      const ev = (r?.events || []).filter(e => e.op === 'attach' && Number(String(e.id).split('|')[0]) === Number(v.id)).pop(), href = ev ? String(ev.id).split('|').slice(1).join('|') : '';
      if (!href) return x.message(L('Nie widzę dodanego zdjęcia w Vantify. Karta nadal pokazuje brak.', 'I do not see an added photo in Vantify. The card still shows it missing.'));
      /* potwierdzenie odczytem listy plików przy zleceniu, nie samą odpowiedzią na dodanie */
      hrefs[idx[0]] = href;
      const st = await act(P, { op: 'status', ids: [v.id], fileHrefs: hrefs.filter(Boolean) }), j2 = st.status === 'ok' ? (st.jobs || [])[0] : null;
      const ok2 = j2 && !j2.error && Array.isArray(j2.seenHrefs);
      await keep([], ok2 ? j2.seenHrefs : seen0);
      if (!ok2) return x.message(j2 && !j2.error ? L('Dodane w oknie, ale nie udało się odczytać plików przy zleceniu. Stuknij „⚠ Vantify”, żeby sprawdzić.', 'Added in the window, but the files on the job could not be read. Tap “⚠ Vantify” to check.') : why(j2?.error ? { code: j2.error } : st, L));
      return done();
    };
    x.message(L('Dosyłam zdjęcia do Vantify…', 'Sending the photos to Vantify…'));
    const r = await act(P, { op: 'attach', id: v.id, files, known: seen0 });
    if (r.status === 'nowzor') return inWindow(r);
    /* błąd w trakcie: zdjęcia już dodane zostają zapisane na swoich pozycjach, żeby następna próba ich nie dublowała */
    const sent = Array.isArray(r.sent) ? r.sent : [];
    if (r.status !== 'ok') { if (sent.length) await keep(sent, seen0); return x.message(why(r, L)); }
    if (!Array.isArray(r.seenHrefs)) { await keep(sent, seen0); return x.message(L('Dosłane, ale nie udało się odczytać plików przy zleceniu. Stuknij „⚠ Vantify”, żeby sprawdzić.', 'Sent, but the files on the job could not be read. Tap “⚠ Vantify” to check.')); }
    await keep(sent, r.seenHrefs);
    return done();
  }
  function label(j, L) { return j.final ? L('zamknięte', 'closed') : j.status === 'approval_pending' ? L('czeka na zatwierdzenie', 'awaiting approval') : j.status === 'acknowledged' ? L('zatwierdzone – można zamknąć', 'approved – ready to close') : j.status === 'commenced' ? L('rozpoczęte', 'commenced') : j.status; }
  /* zamknięte w Vantify = w apce Zakończone (Grzegorz 03/12/2026): karta (szkic) i zlecenie na liście – ten sam zapis co odczyt w tle (setReactiveVantify) */
  async function update(x, j, extra) { const v = x.draft.vantify, konczy = !!j.final && x.draft.status !== 'completed'; if (v.status === j.status && !!v.final === !!j.final && !extra && !konczy) return; x.draft.vantify = { ...v, status: j.status, final: !!j.final, ...(j.final && !v.closedAt ? { closedAt: new Date().toISOString() } : {}), ...(extra || {}) }; if (konczy) { x.draft.status = 'completed'; x.draft.temporary = false; } await x.persist(); if (j.final && w.OESTHandover?.repository) await w.OESTHandover.repository.setReactiveVantify([{ id: v.id, status: j.status, final: true }]).catch(() => 0)/* blad-ok: best-effort list mirror, the next download re-syncs */; x.render(); }

  /* po wysyłce: zapis „sprawdzam do …” na karcie, komunikat zamiast błędu, sprawdzanie w tle */
  async function czekajNaPliki(x, tekst) {
    x.draft.vantify = { ...x.draft.vantify, ...czekaj() }; await x.persist(); x.render();
    ok(x, tekst); pilnuj(SPR_CO); licz().catch(() => {}); // blad-ok: background refresh keeps the last count
  }
  /* sprawdzanie w tle: co 30 s przez 10 min wszystkie zlecenia z plikami „czeka” (karta otwarta albo nie, także na innym ekranie apki);
     po zamknięciu apki – od nowa przy następnym otwarciu (termin minął = jeden ostatni odczyt, potem ⚠). Wynik: krótki napis na dole ekranu
     i wpis w dzwonku (dzwonek()) – „sprawdzam (n)” albo „⚠ nie dotarło” do czasu ponownej wysyłki */
  let pilnujT = null, pilnujTrwa = false, dzwonekStan = { czeka: 0, nie: [] };
  function pilnuj(za) { clearTimeout(pilnujT); pilnujT = setTimeout(() => { runda().catch(() => {})/* blad-ok: background poll, the next trigger restarts it */; }, za == null ? 0 : za); }
  const toast = t => { try { w.OESTOkna?.toast?.(t); } catch (e) {} /* blad-ok: best-effort toast, the bell entries carry the same info */ };
  function coDotarlo(v, nv) { const z = (v.photos?.hrefs || []).some(h => !(v.photos.seen || []).includes(h)), s = v.sheet?.href && v.sheet.seen === false && nv.sheet?.seen; return z && s ? w.OESTT('zdjęcia i Job Sheet dotarły', 'photos and Job Sheet arrived') : s ? w.OESTT('Job Sheet dotarł', 'Job Sheet arrived') : w.OESTT('zdjęcia dotarły', 'photos arrived'); }
  async function runda() {
    const P = plugin(), H = w.OESTHandover?.repository;
    if (pilnujTrwa || !P || !H) return;
    pilnujTrwa = true; let dalej = false;
    try {
      const s = await H.get(), lista = zebranie(s, sprawdza);
      const zmiany = [];
      for (const { v } of lista.values()) {
        const koniec = Date.parse(v.czekaDo) <= Date.now(), hrefs = [...(v.photos?.hrefs || []), ...(v.sheet?.href ? [v.sheet.href] : [])];
        const r = await act(P, { op: 'status', ids: [v.id], fileHrefs: hrefs }, true), j = r.status === 'ok' ? (r.jobs || [])[0] : null;
        /* odczyt nieudany = nie wiadomo: sprawdzam dalej do terminu, po terminie ⚠ (nic nie udaje, że dotarło) */
        if (!j || j.error || !Array.isArray(j.seenHrefs)) { if (koniec) { zmiany.push({ id: v.id, status: v.status, final: !!v.final, patch: { nieDotarlo: true } }); toast('⚠ Vantify #' + v.id + w.OESTT(': nie udało się sprawdzić plików – stuknij zlecenie, żeby spróbować znowu.', ': could not check the files – tap the job to try again.')); } else dalej = true; continue; }
        const photos = v.photos ? { ...v.photos, seen: (v.photos.hrefs || []).filter(h => j.seenHrefs.includes(h)) } : null, sheet = v.sheet?.href ? { ...v.sheet, seen: j.seenHrefs.includes(v.sheet.href) } : null;
        const nv = { ...v, ...(photos ? { photos } : {}), ...(sheet ? { sheet } : {}) }, zostalo = brakPlikow(nv).length;
        /* zapis scala wynik z aktualnym stanem (reactive-store.js): pliki wysłane w trakcie odczytu zostają, a ich sprawdzanie trwa dalej */
        zmiany.push({ id: v.id, status: j.status, final: !!j.final, patch: { pliki: { seen: j.seenHrefs, sprawdzone: hrefs }, ...(zostalo ? (koniec ? { nieDotarlo: true } : {}) : { czekaDo: null, nieDotarlo: false }) } });
        if (!zostalo) toast('✓ Vantify #' + v.id + ': ' + coDotarlo(v, nv) + '.');
        else if (koniec) toast('⚠ Vantify #' + v.id + w.OESTT(': nie dotarło po 10 min – stuknij zlecenie, żeby wysłać jeszcze raz.', ': did not arrive after 10 min – tap the job to send again.'));
        else dalej = true;
      }
      const n = zmiany.length ? await H.setReactiveVantify(zmiany) : 0;
      if (n) try { w.dispatchEvent(new CustomEvent('oest:reactive-vantify', { detail: { n } })); } catch (e) {} // blad-ok: best-effort event, the write already happened
      /* następna runda z aktualnego zapisu (plik wysłany w trakcie odczytu też dostaje swoje sprawdzanie, przegląd Codex #282) */
      const s2 = await H.get().catch(() => null)/* blad-ok: background re-read, null ends the poll */, czeka = v => !!(v?.id && v.czekaDo && !v.nieDotarlo && brakPlikow(v).length);
      if (s2 && ((s2.jobs || []).some(j => czeka(j.reactive?.vantify)) || Object.values(s2.reactiveDrafts || {}).some(d => czeka(d?.vantify)))) dalej = true;
      await licz(H);
    } finally { pilnujTrwa = false; }
    if (dalej) pilnuj(SPR_CO);
  }
  /* stan dzwonka z zapisu (bez Vantify): ile sprawdzam, które nie dotarły (z trasą zlecenia) */
  async function licz(H) {
    H = H || w.OESTHandover?.repository; if (!H) return;
    const s = await H.get().catch(() => null)/* blad-ok: the bell keeps the last count */; if (!s) return;
    const st = { czeka: zebranie(s, sprawdza).size, nie: [] };
    for (const { v, cel } of zebranie(s, nieDotarlo).values()) st.nie.push({ id: v.id, cel });
    dzwonekStan = st;
    try { w.dispatchEvent(new CustomEvent('oest:vantify-czeka', { detail: { ...st, wpisy: dzwonek } })); } catch (e) {} // blad-ok: best-effort event dispatch
  }
  /* wpisy dzwonka na ekranie głównym (home.js): { ikona, cel, tytul, opis } */
  function dzwonek() {
    const out = [];
    if (dzwonekStan.czeka) out.push({ ikona: 'rx', cel: 'reactive', tytul: 'Vantify', opis: w.OESTT('Sprawdzam, czy dotarło (', 'Checking whether it arrived (') + dzwonekStan.czeka + ')' });
    dzwonekStan.nie.forEach(x => out.push({ ikona: 'rx', cel: x.cel, tytul: '⚠ Vantify #' + x.id, opis: w.OESTT('Nie dotarło – stuknij, żeby wysłać jeszcze raz', 'Did not arrive – tap to send again') }));
    return out;
  }
  w.addEventListener('oest:vantify-pobrane', () => { pilnuj(); });
  setTimeout(() => { licz().catch(() => {})/* blad-ok: background refresh keeps the last count */; pilnuj(); }, 3000);

  /* status z Vantify dla wszystkich zleceń Reactive z numerem, jeszcze niezamkniętych (Grzegorz 26/11/2026: „w apce W trakcie, a w Vantify
     od dawna zamknięte”): po każdym udanym pobraniu z Vantify (ręcznym i co 4 h) ten sam odczyt co „Sprawdź” na karcie, po 20 numerów */
  let refreshing = null;
  function odswiez() {
    if (refreshing) return refreshing;
    const P = plugin(), H = w.OESTHandover?.repository;
    if (!P || !H) return Promise.resolve(0);
    refreshing = (async () => {
      const s = await H.get(), ids = new Set();
      /* też zamknięte w Vantify, które w apce nie są jeszcze Zakończone (Grzegorz 03/12/2026) */
      const add = (v, st) => { if (v?.id && (!v.final && !v.closedAt || st !== 'completed')) ids.add(Number(v.id)); };
      (s.jobs || []).forEach(j => add(j.reactive?.vantify, j.reactive?.status)); Object.values(s.reactiveDrafts || {}).forEach(d => add(d?.vantify, d?.status));
      const all = [...ids], got = [];
      for (let i = 0; i < all.length; i += 20) { const r = await act(P, { op: 'status', ids: all.slice(i, i + 20) }, true); if (r.status !== 'ok') break; got.push(...(r.jobs || [])); }
      const n = got.length ? await H.setReactiveVantify(got) : 0;
      if (n) try { w.dispatchEvent(new CustomEvent('oest:reactive-vantify', { detail: { n } })); } catch (e) {} // blad-ok: best-effort event, the write already happened
      return n;
    })().catch(() => 0)/* blad-ok: background refresh, 0 means nothing updated */.finally(() => { refreshing = null; });
    return refreshing;
  }
  w.addEventListener('oest:vantify-pobrane', () => { odswiez(); });

  /* „Wyślij Job Sheet do Vantify” (Grzegorz 27/11/2026): przed zatwierdzeniem PDF „JOB SHEET … nr” do Files zlecenia; najpierw okienko,
     że zamknie bot po zatwierdzeniu. Napis przycisku zmienia się ze stanem z Vantify (odczyt przy otwarciu karty, co 4 h, stuknięcie). */
  async function sheet(x) {
    const { draft: d, L } = x, P = plugin();
    if (state(d) !== 'approval') return check(x);
    if (!P) return x.message(L('Vantify działa w aplikacji na telefonie.', 'Vantify works in the phone app.'));
    /* Job Sheet już raz wysłany, a niepotwierdzony: najpierw odczyt plików przy zleceniu (przegląd Codex #282) – jest = bez drugiej kopii; nie da się odczytać = nic nie wysyłam */
    const sh = d.vantify.sheet;
    if (sh?.href && sh.seen === false) {
      x.message(L('Sprawdzam, czy Job Sheet jest już w Vantify…', 'Checking whether the Job Sheet is already in Vantify…'));
      const c = await act(P, { op: 'status', ids: [d.vantify.id], fileHrefs: [sh.href] }), j = c.status === 'ok' ? (c.jobs || [])[0] : null;
      if (!j || j.error || !Array.isArray(j.seenHrefs)) return x.message(L('Nie udało się odczytać plików przy zleceniu – spróbuj później. Nic nie wysłałem.', 'Could not read the files on the job – try later. Nothing was sent.'));
      if (j.seenHrefs.includes(sh.href)) { const nv = { ...d.vantify, sheet: { ...sh, seen: true } }; await update(x, j, { sheet: nv.sheet, ...(brakPlikow(nv).length ? {} : { czekaDo: null, nieDotarlo: false }) }); licz().catch(() => {})/* blad-ok: background refresh keeps the last count */; return ok(x, L('✓ Job Sheet jest już w Vantify. Nic nie wysyłałem drugi raz.', '✓ The Job Sheet is already in Vantify. Nothing was sent twice.')); }
    }
    if (!await ask({ title: L('Job Sheet do Vantify #', 'Job Sheet to Vantify #') + d.vantify.id, text: L('Wyślę Job Sheet (PDF) do plików zlecenia w Vantify. Zlecenie czeka na zatwierdzenie: gdy Vantify je zatwierdzi, bot sam je zamknie z tym Job Sheetem i przyśle maila. Do tego czasu apka sprawdza stan w Vantify, a napis przycisku się zmienia.', 'I will send the Job Sheet (PDF) to the job files in Vantify. The job is awaiting approval: once Vantify approves it, the bot closes it with this Job Sheet and emails you. Until then the app checks the state in Vantify and the button label changes.'), ok: L('Tak, wyślij', 'Yes, send'), cancel: L('Wróć', 'Back') })) return x.message('');
    x.message(L('Biorę Job Sheet (PDF) z podglądu…', 'Taking the Job Sheet (PDF) from the preview…'));
    const js = await x.jobSheet(), b64 = await w.OESTVoice.base64(new Blob([js.pdf], { type: 'application/pdf' }));
    x.message(L('Wysyłam Job Sheet do Vantify…', 'Sending the Job Sheet to Vantify…'));
    const r = await act(P, { op: 'sheet', id: d.vantify.id, summary: d.vantify.summary || '', file: { b64, name: js.name, title: js.title, type: 'application/pdf' } });
    if (r.status === 'differs') { if (r.job) await update(x, r.job); return x.message(r.why === 'final' ? 'Vantify #' + d.vantify.id + ': ' + L('zamknięte', 'closed') : L('Zlecenie w Vantify różni się od karty (', 'The job in Vantify differs from the card (') + r.why + L('). Nic nie wysłałem.', '). Nothing was sent.')); }
    if (r.status === 'nowzor') return x.message(L('Vantify nie przyjął pliku z apki (', 'Vantify did not accept the file from the app (') + (r.code || '') + L('). Dodaj Job Sheet w Vantify ręcznie albo zamknij po zatwierdzeniu.', '). Add the Job Sheet in Vantify by hand or close after approval.'));
    if (r.status !== 'ok') return x.message(why(r, L));
    await update(x, r.job || { status: d.vantify.status }, { sheet: { title: js.title, href: r.href, at: new Date().toISOString(), seen: !!r.fileSeen }, ...(r.fileSeen || !r.href ? {} : czekaj()) });
    if (!r.fileSeen && r.href) { pilnuj(SPR_CO); licz().catch(() => {})/* blad-ok: background refresh keeps the last count */; return ok(x, L('Job Sheet wysłany. Sprawdzam w Vantify, czy dotarł – dam znać.', 'Job Sheet sent. Checking Vantify whether it arrived – I will let you know.')); }
    (r.fileSeen ? t => ok(x, t) : x.message)(r.fileSeen ? L('✓ Job Sheet w Vantify. Bot zamknie zlecenie po zatwierdzeniu.', '✓ Job Sheet in Vantify. The bot closes the job after approval.') : L('Job Sheet wysłany, ale nie widzę go jeszcze przy zleceniu – sprawdź w Vantify.', 'Job Sheet sent, but I do not see it on the job yet – check in Vantify.'));
  }
  /* bot na tym zleceniu (Grzegorz 27/11/2026: „zlecenia, których nie chcę, żeby automat zamykał”): wyłączony = plik „BOT STOP <nr>”
     w Smart Managed Solutions / OEST App / Reactive na Dysku; bot (tools/bot-vantify) przy takim pliku nic nie robi. Włączenie usuwa plik. Bez numeru zlecenia plik powstaje przy zakładaniu. */
  const STOP = nr => 'BOT STOP ' + nr + '.txt'; // i18n-ok: nazwa pliku na Dysku czytana przez bota
  async function botZnacznik(d) {
    const G = w.OESTGoogle, nr = d?.vantify?.id;
    if (!nr || !G) return true;
    try {
      if (!(await G.ready('drive'))) await G.connect('drive');
      const root = await w.OESTDysk.folder(G, 'reactive'), f = await G.findFile(root, STOP(nr)); // i18n-ok: folder na Dysku
      if (d.botOff && !f) await G.uploadFile(root, STOP(nr), new Blob(['OEST bot: do not close job #' + nr + '\n'], { type: 'text/plain' }));
      if (!d.botOff && f) await G.removeFile(f.id);
      return true;
    } catch (e) { return false; }
  }
  async function bot(x, on) {
    const { draft: d, L } = x;
    if (d.vantify?.final || d.vantify?.closedAt) return;
    d.botOff = !on; await x.persist(); x.render();
    if (!d.vantify?.id) return x.message(on ? '' : L('Bot nie zamknie tego zlecenia. Zapamiętam to przy zakładaniu.', 'The bot will not close this job. Saved for when it is created.'));
    x.message(await botZnacznik(d) ? (on ? L('Bot zamknie zlecenie #', 'The bot closes job #') + d.vantify.id + L(' po zatwierdzeniu.', ' after approval.') : L('Bot nie zamknie zlecenia #', 'The bot will not close job #') + d.vantify.id + '.') : L('Nie udało się zapisać na Dysku ustawienia bota. Sprawdź połączenie z Google i przełącz jeszcze raz.', 'Could not save the bot setting on Drive. Check the Google connection and switch again.'));
  }
  async function close(x) {
    const { draft: d, L } = x, P = plugin(), s = state(d);
    if (s === 'none' || s === 'pending') return x.message(L('Najpierw Open Vantify.', 'Open Vantify first.'));
    if (s !== 'open') return check(x);
    if (!P) return x.message(L('Vantify działa w aplikacji na telefonie.', 'Vantify works in the phone app.'));
    const miss = [];
    if (!(d.afterMediaIds || []).length) miss.push(L('zdjęć po', 'after photos'));
    if (!String(d.endNote || '').trim() && !await x.english('end', '', true)) miss.push(L('info na koniec', 'end info'));
    if (miss.length && !await ask({ title: 'Close Vantify', text: L('Brakuje: ', 'Missing: ') + miss.join(', ') + '.', ok: L('Zamknij mimo to', 'Close anyway'), cancel: L('Wróć', 'Back') })) return;
    x.message(L('Sprawdzam zlecenie w Vantify…', 'Checking the job in Vantify…'));
    const st = await act(P, { op: 'status', ids: [d.vantify.id] }), j = st.status === 'ok' ? (st.jobs || [])[0] : null;
    if (!j || j.error) return x.message(why(j?.error ? { code: j.error } : st, L));
    await update(x, j);
    if (j.final || j.status === 'approval_pending') return x.message('Vantify #' + d.vantify.id + ': ' + label(j, L));
    const suma = String(j.summary || '');
    if (d.vantify.summary && suma.trim() !== d.vantify.summary.trim()) return x.message(L('W Vantify zlecenie ma inną nazwę: „', 'In Vantify the job has a different name: “') + suma + L('”. Nic nie wysłałem.', '”. Nothing was sent.'));
    x.message(L('Biorę Job Sheet (PDF) z podglądu…', 'Taking the Job Sheet (PDF) from the preview…'));
    const sheet = await x.jobSheet(), day = sheet.date.toLocaleDateString('en-GB');
    const jest = d.vantify.sheet?.href ? d.vantify.sheet : null; // Job Sheet już w Files zlecenia (przycisk „Wyślij Job Sheet do Vantify”) – bez drugiego pliku
    if (!await ask({ title: 'Close Vantify #' + d.vantify.id, text: L('Wyślę do Vantify: Commence (jeśli trzeba) i Complete z datą ', 'I will send to Vantify: Commence (if needed) and Complete dated ') + day + (jest ? L('. Job Sheet ', '. The Job Sheet ') + jest.title + L(' jest już przy zleceniu – bez drugiego pliku.', ' is already on the job – no second file.') : L(' oraz plik ', ' with the file ') + sheet.name + '.'), ok: L('Tak, zamknij', 'Yes, close'), cancel: L('Wróć', 'Back') })) return x.message('');
    const b64 = await w.OESTVoice.base64(new Blob([sheet.pdf], { type: 'application/pdf' }));
    /* zamknięcie w oknie Vantify tylko, gdy zlecenie wymaga innego typu dokumentu (przegląd Codex #146) albo Vantify odrzucił
       zamknięcie wzorem wbudowanym z zapisu 18/11 (Grzegorz 20/11/2026: bez nauki w oknie) */
    const inWindow = async r0 => {
      const other = r0.why === 'doctype', started = r0.op === 'complete';
      await ask({ title: 'Close Vantify', text: other ? L('To zlecenie wymaga innego typu dokumentu niż zwykły Job Sheet. Zamknij je w oknie Vantify i wybierz typ przy Upload – apka poda Job Sheet.', 'This job needs a different document type than the usual Job Sheet. Close it in the Vantify window and pick the type at Upload – the app offers the Job Sheet.') : L('Vantify nie przyjął ', 'Vantify did not accept ') + (r0.op === 'commence' ? 'Commence' : 'Complete') + L(' z apki (', ' from the app (') + (r0.msg || r0.code || '') + ')' + (started ? L('; Commence już przeszło', '; Commence already went through') : '') + L('. Dokończ w oknie Vantify – przy Upload apka poda Job Sheet. Apka zapamięta, jak to zrobiłeś.', '. Finish in the Vantify window – at Upload the app offers the Job Sheet. The app remembers how you did it.'), alert: true });
      let r; try { r = await P.open({ lang: L('pl', 'en'), hash: jobHash(d.vantify.id, 'status'), fileB64: b64, fileName: sheet.name }); } catch (e) { return x.message(why({ code: e?.code || e?.message }, L)); }
      const done = (r?.events || []).some(e => e.op === 'complete' && Number(e.id) === Number(d.vantify.id));
      return done ? check(x) : x.message(L('Nie widzę zamknięcia w Vantify. Zlecenie zostaje otwarte.', 'I do not see the job closed in Vantify. It stays open.'));
    };
    x.message(L('Zamykam w Vantify…', 'Closing in Vantify…'));
    const r = await act(P, { op: 'close', id: d.vantify.id, summary: d.vantify.summary || '', onSite: sheet.start.toISOString(), done: sheet.date.toISOString(), ...(jest ? { sheetHref: jest.href, sheetTitle: jest.title } : { file: { b64, name: sheet.name, title: sheet.title, type: 'application/pdf' } }) });
    if (r.status === 'differs') { if (r.job) await update(x, r.job); return x.message(L('Zlecenie w Vantify różni się od karty (', 'The job in Vantify differs from the card (') + r.why + L('). Nic nie wysłałem.', '). Nothing was sent.')); }
    if (r.status === 'nowzor') return inWindow(r);
    if (r.status !== 'ok') return x.message(why(r, L));
    /* plik zapamiętany na karcie: bez potwierdzenia pliku karta pokazuje „⚠ Brak pliku”, stuknięcie sprawdza znowu (przegląd Codex #146) */
    await update(x, r.job || { status: d.vantify.status }, { fileSeen: !!r.fileSeen, sheetTitle: jest ? jest.title : sheet.title });
    if (!r.closed) return x.message(L('Vantify nie potwierdził zamknięcia. Sprawdź zlecenie w Vantify.', 'Vantify did not confirm the job is closed. Check the job in Vantify.'));
    ok(x, r.fileSeen ? L('✓ Zamknięte w Vantify z Job Sheet.', '✓ Closed in Vantify with the Job Sheet.') : L('✓ Zamknięte w Vantify, ale nie widzę pliku przy zleceniu – sprawdź w Vantify.', '✓ Closed in Vantify, but I do not see the file on the job – check in Vantify.'));
  }
  /* raport inspekcji do jej zlecenia Vantify (Grzegorz 05/12/2026: po „Wyślij” „Oba, ale zostaw opcję dodania raportu bez zamykania zlecenia…
     w każdej inspekcji”): ta sama droga co Reactive – op „sheet” (plik do Files, zlecenie otwarte) albo „close” (Commence jeśli trzeba,
     Complete z plikiem) w vantify-akcje.js. o = { id, pdf (bajty), name, title, zamknij, data } → { ok, tekst } */
  async function raport(o) {
    const L = w.OESTT, P = plugin(), nr = 'Vantify #' + o.id + ': ';
    if (!P) return { ok: false, tekst: L('Vantify działa w aplikacji na telefonie.', 'Vantify works in the phone app.') };
    const file = { b64: await w.OESTVoice.base64(new Blob([o.pdf], { type: 'application/pdf' })), name: o.name, title: o.title, type: 'application/pdf' };
    const d = clampDay(o.data instanceof Date ? o.data : new Date()).toISOString();
    const r = await act(P, o.zamknij ? { op: 'close', id: o.id, onSite: d, done: d, file } : { op: 'sheet', id: o.id, file });
    if (r.status === 'differs') return { ok: false, tekst: nr + (r.why === 'final' ? L('zlecenie jest już zamknięte.', 'the job is already closed.') : r.why === 'approval' ? L('zlecenie czeka na zatwierdzenie. Nic nie wysłałem.', 'the job is awaiting approval. Nothing was sent.') : L('zlecenie w Vantify nie pozwala na to (', 'the job in Vantify does not allow it (') + r.why + L('). Nic nie wysłałem.', '). Nothing was sent.')) };
    if (r.status === 'nowzor') return { ok: false, tekst: nr + L('Vantify nie przyjął tego z apki (', 'Vantify did not accept it from the app (') + (r.msg || r.code || r.why || '') + L('). Dokończ w Vantify ręcznie.', '). Finish it in Vantify by hand.') };
    if (r.status !== 'ok') return { ok: false, tekst: nr + why(r, L) };
    if (o.zamknij && !r.closed) return { ok: false, tekst: nr + L('Vantify nie potwierdził zamknięcia. Sprawdź zlecenie w Vantify.', 'Vantify did not confirm the job is closed. Check the job in Vantify.') };
    const plik = r.fileSeen ? '' : L(' Nie widzę jeszcze pliku przy zleceniu – sprawdź w Vantify.', ' I do not see the file on the job yet – check in Vantify.');
    return { ok: true, tekst: '✓ ' + nr + (o.zamknij ? L('zamknięte z raportem.', 'closed with the report.') : L('raport dodany, zlecenie otwarte.', 'report added, the job stays open.')) + plik };
  }
  /* daty do Vantify: start = pierwsze zdjęcie przed, koniec = ostatnie zdjęcie po (jak Job Sheet); nie wcześniej niż założenie, nie w przyszłości */
  function clampDay(d, from) { const now = new Date(), f = from ? new Date(from) : null; if (!(d instanceof Date) || isNaN(d) || d > now) d = now; if (f && !isNaN(f) && d < f) d = new Date(Math.min(now, +f + 60000)); return d; }
  /* zlecenie w Chrome (Grzegorz 03/12/2026) albo w oknie Vantify w OEST (Grzegorz 05/12/2026: okno OEST bez pola adresu, a tylko ono
     nagrywa „Zbadaj”): stuknięcie w klocek zlecenia z numerem → wybór „Otwórz w Chrome” / „Otwórz w apce” / „Nie” (Grzegorz 05/12/2026) → zlecenie (ten sam adres – jobHash). Wynik: tekst do pokazania albo '' */
  async function przegladarka(d, L) {
    const id = d?.vantify?.id; if (!id) return '';
    const gdzie = w.OESTOkna?.wybor ? await w.OESTOkna.wybor({ tytul: 'Vantify #' + id, opcje: [{ tekst: L('Otwórz w Chrome', 'Open in Chrome'), wartosc: 'chrome' }, { tekst: L('Otwórz w apce', 'Open in the app'), wartosc: 'oest' }], anuluj: L('Nie', 'No') }) : null;
    if (!gdzie) return '';
    const P = plugin(); if (!P) return L('To działa w telefonie.', 'This works on the phone.');
    if (gdzie === 'oest') { try { await P.open({ lang: L('pl', 'en'), hash: jobHash(id, 'status') }); return ''; } catch (e) { return L('Nie udało się otworzyć okna Vantify.', 'Could not open the Vantify window.'); } }
    try { await P.chrome({ url: 'https://savillsuk.cafm.vantify.com/' + jobHash(id, 'status') }); return ''; } catch (e) { return L('Nie udało się otworzyć Chrome.', 'Could not open Chrome.'); }
  }
  w.OESTReactiveVantify = { przegladarka, odswiez, przyciski, nazwaEn, wyslane, open, close, sheet, bot, check, zdjecia, notatki, state, photosMissing, sprawdza, nieDotarlo, dzwonek, pilnujTeraz: () => pilnuj(0), clampDay, groupOrder, raport, UPDATE_TEXT };
})(window);
