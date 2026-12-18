/* Model tekstowy na telefonie (OESTModel): Gemma 4 E4B (domyślnie) albo E2B przez LiteRT-LM, offline.
   Plik modelu leży RAZ na telefonie: folder „Modele” w pamięci telefonu (Grzegorz 25/11/2026), apka czyta go bez kopiowania;
   pobranie w apce tylko, gdy tam go nie ma.
   AGENCI NA POLA (Grzegorz 26/11/2026): każde pole ma własnego agenta = wspólne zasady (COMMON) + własna instrukcja (AGENTS)
   + słownik pojęć. Jedno wejście: agent(id, tekst albo lista notatek, { context, reference }).
   Agent pracuje tylko na oryginale Grzegorza podanym w wywołaniu – nigdy na wyniku innego agenta ani swoim wcześniejszym.
   opiszZdjecie(tytuł, zdjęcie base64) – agent „zdjecie”: opis zdjęcia krokami z podsumowaniem (Grzegorz 28/11/2026).
   czytajKartke(opis kartki, zdjęcie base64) – agent „kartka”: odczyt ręcznie wypełnionej kartki do JSON (Grzegorz 04/12/2026, Water Feature).
   translate() – wierne tłumaczenie PL → EN w tej samej formie (krótkie pola, np. pomieszczenie) – nie jest agentem pola.
   Wynik zawsze do akceptacji. */
(function (w) {
  'use strict';
  var MODELS = {
    E2B: { name: 'gemma-4-E2B-it.litertlm', size: '2,6 GB', url: 'https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/resolve/main/gemma-4-E2B-it.litertlm' },
    E4B: { name: 'gemma-4-E4B-it.litertlm', size: '3,7 GB', url: 'https://huggingface.co/litert-community/gemma-4-E4B-it-litert-lm/resolve/main/gemma-4-E4B-it.litertlm' }
  };
  // wspólne zasady wszystkich agentów: apka służy tylko do pracy inżynierskiej w budynku (Grzegorz 02/11)
  var ROLE = 'You are an experienced building inspection and maintenance engineer in the UK (building fabric, mechanical and electrical maintenance). ';
  var COMMON = ROLE +
    'You write the text for one field of a maintenance app, using correct engineering terminology, in clear, professional British English. ' +
    'Rules for every field: work only from the text given in this request; keep every fact exactly; copy all numbers, units, dates, device codes, ' +
    'room names and product names character for character; do not add causes, opinions, assumptions or new facts; ' +
    'do not leave out any information; if the text is in Polish, translate it faithfully; keep the meaning, the point of view and who did what: ' +
    'a report stays a report ("I was asked to build X" must never become "Please build X"); never turn it into a request, an order or a question. ' +
    'Output only the final text for the field, with no preamble, no headings, no quotation marks and no notes about what you changed.';
  // agent na każde pole: po co jest pole i jak ma wyglądać tekst (Grzegorz 26/11/2026; punktory tylko w opisie pracy, częściach i rekomendacji)
  var AGENTS = {
    summary: { nazwa: ['Summary w Vantify', 'Summary in Vantify'], instrukcja: 'Field: Summary, the job title in the CAFM system. Write a short title for this maintenance job, at most 10 words, on one line, with no full stop at the end and no bullet points. Do not add recommendations.' },
    description: { nazwa: ['Description w Vantify', 'Description in Vantify'], instrukcja: 'Field: Description of a new job request in the CAFM system. Describe what is wrong or what needs to be done, in one to three sentences, with no bullet points. Do not add recommendations.' },
    opis: { nazwa: ['Job Sheet – opis pracy', 'Job Sheet – work description'], instrukcja: 'Field: Work description on the Job Sheet. The text is the engineer\'s notes (written and voice), numbered in order. Combine them into ONE text describing the work. Keep their order and do not repeat the same information. If the notes describe two or more separate tasks, write one bullet point per task, each line starting with "- ". If there is one task, write one or two sentences with no bullet points. Do not add recommendations.' },
    czesci: { nazwa: ['Części', 'Parts'], instrukcja: 'Field: Parts used. List the parts exactly as given, with quantities and codes unchanged. If there is more than one part, write one part per line starting with "- ". If there is one part, write it as a short name with no full stop. Do not add any other words.' },
    // notatka głosowa (Grzegorz 30/11/2026): własny agent dla tekstu z rozpoznawania mowy (Parakeet), zamiast agenta „uwaga”
    glos: { nazwa: ['Notatka głosowa', 'Voice note'], instrukcja: 'Field: Voice note. The text is a speech-to-text transcript of the engineer, usually in Polish, so it may contain filler words, false starts and repeated words. ' +
      'Write it as one or two clear sentences. Leave out filler words, false starts and repetitions, but keep every fact. No bullet points. Do not add recommendations. ' +
      // tylko angielski (Grzegorz 03/12/2026: „Paweł” zamiast „panel” przeszło z rozpoznawania mowy do Job Sheet)
      'Write only in English; never copy Polish words into the answer.' },
    uwaga: { nazwa: ['Uwaga w inspekcji', 'Inspection remark'], instrukcja: 'Field: Remark in an inspection report. The text is the engineer\'s notes, numbered in order. Write one or two well-built sentences; if there are several notes, write one coherent paragraph, keeping their order and not repeating the same information. No bullet points. Do not add recommendations.' },
    // czat (Grzegorz 27/11/2026): rozmowa z Gemmą jako inżynierem – pytania techniczne i handover głosem; własne zasady zamiast COMMON (odpowiada, nie tłumaczy)
    czat: { nazwa: ['Czat z Gemmą', 'Chat with Gemma'], wlasne: true, instrukcja: 'You are talking with a maintenance engineer at work. Answer in the language the engineer uses (Polish or English), clearly and briefly, using correct engineering terminology. ' +
      'Answer technical questions from general engineering knowledge; if you are not sure, say so, and never invent figures, standards, regulations or facts about this building. ' +
      'If the engineer dictates a handover or a list of tasks, organise it into a clear handover in professional British English: group items by building (Tower A, Tower B, Pavilion) when buildings are mentioned, one bullet point per item starting with "- ", keep every fact, number and code exactly and add nothing. ' +
      'Output only your reply, with no preamble.' },
    // opis zdjęcia (Grzegorz 28/11/2026): zdjęcie + tytuł zlecenia, krokami i podsumowanie na końcu; własne zasady (wejściem jest zdjęcie, nie tekst)
    zdjecie: { nazwa: ['Opis zdjęcia', 'Photo description'], wlasne: true, zdjecie: true, instrukcja: 'Field: Photo description for a maintenance job. You get one photo and the job title in English. ' +
      'The title only tells you which item to look at; it is not proof of a fault. Write in clear, professional British English, using correct engineering terminology, in these steps:\n' +
      '1. Item: find the main item on the photo, using the job title to decide which item it is. If it is not on the photo, say so and stop.\n' +
      '2. Description: describe the item as an engineer: what it is, its type and finish, and how it is fitted.\n' +
      '3. Defects on the item: the defects you can see on it. If the fault named in the title is not visible, say so plainly.\n' +
      '4. Surroundings: defects you can see around the item, such as the wall, floor, seals and fixings; if there are none, write "None visible".\n' +
      'Summary: one or two sentences that sum up steps 1 to 4.\n' +
      'Describe only what you can see on the photo; do not add causes, assumptions or new facts, and do not give recommendations. Write only in English; never copy Polish words into the answer. Output only the steps and the summary, with no preamble.' },
    // odczyt kartki (Grzegorz 04/12/2026, Water Feature): zdjęcie ręcznie wypełnionej tabeli → JSON; opis kartki (kolumny, wiersze, dozwolone odpowiedzi)
    // daje rodzaj inspekcji w wywołaniu (OESTFlush.promptKartki); apka sprawdza każdą wartość sama – niepewne i niepasujące zostają puste
    kartka: { nazwa: ['Odczyt kartki', 'Sheet reading'], wlasne: true, zdjecie: true, instrukcja: 'Task: read a photo of a handwritten paper record sheet (a table) and copy the values into JSON. ' +
      'You get the photo and a description of the sheet: its columns, which rows to read and the allowed answers for each column. ' +
      'Copy only what is written in the cells; never guess, calculate, round or fill in a value that is not clearly written. ' +
      'If a value is unclear, missing or not one of the allowed answers, write an empty string "". ' +
      'Output only the JSON, with no preamble, no notes and no code fences.' },
    rekomendacja: { nazwa: ['Rekomendacja', 'Recommendation'], instrukcja: 'Field: Recommendation. Write only the recommendations the engineer gives in the text; do not invent other actions or recommendations. If there are two or more, write one per line starting with "- ". If there is one, write one sentence with no bullet points.' }
  };
  // stały prompt + słownik pojęć z Ustawienia → AI (Grzegorz 25/11/2026); słownik daje apka przez configure({ glossary }) (module-adapters.js)
  var cfg = {};
  function configure(o) { cfg = Object.assign({}, cfg, o || {}); }
  function glossary() { try { return (cfg.glossary && cfg.glossary()) || []; } catch (e) { return []; } }
  function system(id) {
    var g = glossary().map(function (x) { return '- ' + x.pl + ' = ' + x.en + (String(x.note || '').trim() ? ' (' + x.note.trim() + ')' : ''); });
    var a = AGENTS[id], base = a && a.wlasne ? ROLE + a.instrukcja : COMMON + (a ? '\n\n' + a.instrukcja : '');
    var t = g.length ? base + '\n\nGlossary of site terms (Polish = English to use; meaning in brackets). Always use these English terms:\n' + g.join('\n') : base;
    // cięcie zawsze z markerem, żeby model wiedział, że tekst jest urwany (limit promptu)
    var LIMIT = 7900, OBETE = '\n\n[The text above was cut off here: the request is longer than the prompt limit. Work with what you have.]';
    return t.length > LIMIT ? t.slice(0, LIMIT - OBETE.length) + OBETE : t;
  }
  function plugin() { var C = w.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && (C.Plugins && C.Plugins.OESTModel) || null; }
  // wybór modelu wspólny dla apki i inspekcji (ta sama domena) – własny klucz, niezależny od konta
  function key() { try { var k = w.localStorage.getItem('oest.model.text'); return MODELS[k] ? k : 'E4B'; } catch (e) { return 'E4B'; } }
  function setKey(k) { if (!MODELS[k]) throw Error('MODEL_KEY'); try { w.localStorage.setItem('oest.model.text', k); } catch (e) {} /* blad-ok: the panel shows the default model when the choice is not saved */ wczytaj(); }
  function model() { return MODELS[key()]; }
  function available() { return !!plugin(); }
  function status() { var p = plugin(); if (!p) return Promise.resolve({ supported: false }); var m = model(); return p.status({ name: m.name }).then(function (s) { s.model = key(); s.size = m.size; return s; }); }
  function download() { var m = model(); return plugin().download({ name: m.name, url: m.url }); }
  // zgoda Androida „Dostęp do wszystkich plików” – bez niej apka nie widzi pliku w folderze Modele
  function allowFiles() { return plugin().allowFiles(); }
  function remove() { return plugin().remove({ name: model().name }); }
  // silnik w pamięci od otwarcia OEST do wyjścia z apki (Grzegorz 28/11/2026); brak pliku = nic się nie dzieje
  function wczytaj() { var p = plugin(); if (p && p.preload) p.preload({ name: model().name }).catch(function () {}); } // blad-ok: background preload, status() reports the reason
  function ready() { return status().then(function (s) { return !!(s && s.ready); }, function () { return false; }); }
  // obraz = zdjęcie w base64 (tylko agent „zdjecie”)
  function run(prompt, id, obraz) {
    var p = plugin(); if (!p) return Promise.reject(Error(w.OESTT('Model działa tylko w apce na telefonie.', 'The model works only in the phone app.')));
    var o = { name: model().name, system: system(id), prompt: prompt, temperature: 0.2 }; if (obraz) { o.image = obraz; o.powiadomienie = w.OESTT('Gemma czyta zdjęcie…', 'Gemma is reading the photo…'); } // powiadomienie w trakcie odczytu (ModelService: wyjście z apki go nie przerywa)
    return p.generate(o).then(function (r) { return clean(r && r.text); }, blad);
  }
  function blad(e) {
    var m = String(e && e.message || e);
    if (/NOT_DOWNLOADED/.test(m)) throw Error(w.OESTT('Brak pliku modelu. Ustawienia → AI.', 'The model file is missing. Settings → AI.'));
    if (/ANDROID_TOO_OLD/.test(m)) throw Error(w.OESTT('Model wymaga Androida 12 lub nowszego.', 'The model needs Android 12 or newer.'));
    throw Error(w.OESTT('Model nie zadziałał: ', 'The model failed: ') + m);
  }
  function clean(t) { t = String(t || '').trim().replace(/^["“”']+|["“”']+$/g, '').replace(/^(here is|here's)[^:]*:\s*/i, '').trim(); if (!t) throw Error(w.OESTT('Model nie zwrócił tekstu.', 'The model returned no text.')); return t; }
  function ref(note, reference) { reference = String(reference || '').trim(); return reference && reference !== String(note || '').trim() ? '\n\nOriginal Polish wording (for reference only; the note above is what counts):\n' + reference : ''; }
  // miejsce notatki (np. nazwa inspekcji) – tylko po to, żeby model dobrał właściwe słownictwo; nie dopisuje go do tekstu (08/11/2026)
  function where(context) { context = String(context || '').trim(); return context ? '\n\nContext (for terminology only; do not add it to the text): ' + context : ''; }
  // Agent pola: id z AGENTS, wejście = oryginał Grzegorza (tekst albo lista notatek w kolejności); o.reference = polski oryginał pomocniczo, o.context = miejsce (tylko słownictwo)
  function agent(id, input, o) {
    o = o || {};
    if (!AGENTS[id] || AGENTS[id].zdjecie) return Promise.reject(Error('MODEL_AGENT'));
    var list = (Array.isArray(input) ? input : [input]).map(function (n) { return String(n || '').trim(); }).filter(Boolean);
    if (!list.length) return Promise.reject(Error(w.OESTT('Brak tekstu dla modelu.', 'No text for the model.')));
    var text = list.length > 1 ? list.map(function (n, i) { return (i + 1) + '. ' + n; }).join('\n') : list[0];
    return run('Text:\n' + text + ref(text, o.reference) + where(o.context), id).then(function (t) {
      return id === 'summary' ? t.split('\n')[0].replace(/[.]+$/, '').trim() : t;
    });
  }
  // Wierne tłumaczenie PL → EN w tej samej formie: krótka nazwa zostaje krótką nazwą, zdanie zdaniem (pola do Vantify)
  // Opis zdjęcia: tytuł zlecenia + zdjęcie (base64) → tekst krokami z podsumowaniem; agent „zdjecie”
  function opiszZdjecie(tytul, obraz) {
    tytul = String(tytul || '').trim();
    if (!obraz) return Promise.reject(Error(w.OESTT('Dodaj zdjęcie.', 'Add a photo.')));
    if (!tytul) return Promise.reject(Error(w.OESTT('Wpisz tytuł zlecenia.', 'Type the job title.')));
    // tytuł najpierw po angielsku (to samo tłumaczenie co krótkie pola), żeby w opisie nie zostały polskie słowa (Grzegorz 28/11/2026)
    return translate(tytul).then(function (en) { return run('Job title: ' + en, 'zdjecie', obraz); });
  }
  // Odczyt kartki (agent „kartka”): opis kartki od rodzaju inspekcji + zdjęcie base64 → surowa odpowiedź modelu (JSON sprawdza i rozkłada OESTFlush.kartka)
  function czytajKartke(opis, obraz) {
    if (!obraz) return Promise.reject(Error(w.OESTT('Dodaj zdjęcie.', 'Add a photo.')));
    return run(String(opis || '').trim(), 'kartka', obraz);
  }
  function translate(text, context) {
    return run('Translate this Polish text into English. Keep its form and length: a short label or name stays a short label, ' +
      'a sentence stays a sentence. Do not turn it into a report sentence.\n\nText:\n' + String(text || '').trim() + where(context));
  }
  // Czat (Grzegorz 27/11/2026): jedna trwała rozmowa w bibliotece modelu (wzór Google LiteRT-LM) – każda wiadomość to kolejna tura.
  // Rozmowa leży tylko w tym telefonie (klucz oest.model.czat): z niej wtyczka odtwarza tury, gdy zakłada rozmowę od nowa; „Nowa rozmowa” czyści obie.
  var CZAT = 'oest.model.czat';
  function rozmowa() { try { var r = JSON.parse(w.localStorage.getItem(CZAT) || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function zapiszRozmowe(r) { try { w.localStorage.setItem(CZAT, JSON.stringify(r.slice(-60))); } catch (e) {} /* blad-ok: the answer is returned, only the history copy is lost */ return r; }
  function nowaRozmowa() { try { w.localStorage.removeItem(CZAT); } catch (e) {} /* blad-ok: the local copy stays when storage is full */ var p = plugin(); if (p && p.chatReset) p.chatReset().catch(function () {});/* blad-ok: best-effort plugin reset, the local key is already gone */ return []; }
  // id = agent pola (test promptu z Ustawienia → AI): tekst idzie przez agent(id) dokładnie jak z pola – bez historii rozmowy
  function czat(tekst, id) {
    tekst = String(tekst || '').trim();
    if (!tekst) return Promise.reject(Error(w.OESTT('Wpisz wiadomość.', 'Type a message.')));
    if (id && id !== 'czat') {
      if (!AGENTS[id]) return Promise.reject(Error('MODEL_AGENT'));
      zapiszRozmowe(rozmowa().concat([{ kto: 'ja', tekst: tekst, agent: id }]));
      return agent(id, tekst).then(function (out) { zapiszRozmowe(rozmowa().concat([{ kto: 'gemma', tekst: out, agent: id }])); return out; });
    }
    var p = plugin(); if (!p) return Promise.reject(Error(w.OESTT('Model działa tylko w apce na telefonie.', 'The model works only in the phone app.')));
    var historia = rozmowa().filter(function (m) { return !m.agent; }).map(function (m) { return { role: m.kto === 'ja' ? 'user' : 'model', text: m.tekst }; });
    zapiszRozmowe(rozmowa().concat([{ kto: 'ja', tekst: tekst }]));
    return p.chat({ name: model().name, system: system('czat'), message: tekst, history: historia, temperature: 0.2 }).then(function (r) {
      var out = clean(r && r.text); zapiszRozmowe(rozmowa().concat([{ kto: 'gemma', tekst: out }])); return out;
    }, blad);
  }
  // Sprawdzenie: czy wszystkie liczby i kody z wejścia są w wyniku (ostrzeżenie dla użytkownika, nie blokada)
  function missingNumbers(input, output) {
    // całe liczby jako tokeny: 12 ≠ 120
    var re = /[-−]?\d+(?:[.,]\d+)?/g, norm = function (n) { return n.replace(',', '.').replace('−', '-'); }, have = {}, miss = [];
    (String(output || '').match(re) || []).forEach(function (n) { have[norm(n)] = 1; });
    (String(input || '').match(re) || []).forEach(function (n) { if (!have[norm(n)] && miss.indexOf(n) < 0) miss.push(n); });
    return miss;
  }
  // Panel w Ustawieniach → AI: wybór E2B/E4B, pobranie przez Wi‑Fi, postęp, usunięcie
  // panel „Model tekstowy na telefonie” w Ustawieniach → OCR i modele AI (moduly/szkielet/src/ekrany/Ai.vue): moduł daje dane i akcje, ekran tylko je pokazuje
  // rozmiar nieznany = jawna nieznana wartość, nigdy „NaN” (zasada 3 z PROPOZYCJA-ZABEZPIECZEN)
  function gb(n) { return typeof n === 'number' && isFinite(n) ? (n / 1073741824).toFixed(2).replace('.', ',') + ' GB' : w.OESTT('rozmiar nieznany', 'size unknown'); }
  function panel(err) {
    return status().then(function (s) { return s || {}; }, function (e) { err = w.OESTBledy ? w.OESTBledy.text(e) : e.message; return {}; }).then(function (s) {
      var k = key(), line, shared = !!s.shared;
      if (!available()) line = w.OESTT('Model działa w apce na telefonie.', 'The model works in the phone app.');
      else if (s.supported === false) line = w.OESTT('Ten telefon ma za stary Android (potrzebny 12+).', 'This phone has an older Android (12+ needed).');
      else if (s.ready && shared) line = w.OESTT('✓ Z folderu Modele (' + gb(s.bytes) + '). Działa bez internetu.', '✓ From the Modele folder (' + gb(s.bytes) + '). Works offline.');
      else if (s.ready) line = w.OESTT('✓ Pobrany (' + gb(s.bytes) + '). Działa bez internetu.', '✓ Downloaded (' + gb(s.bytes) + '). Works offline.');
      else if (s.access === false) line = w.OESTT('Apka nie ma zgody na odczyt folderu Modele. Stuknij „Zezwól” i włącz OEST.', 'The app may not read the Modele folder. Tap “Allow” and switch OEST on.');
      else if (s.downloading) line = s.paused ? w.OESTT('⏸ Czeka na Wi‑Fi… ', '⏸ Waiting for Wi‑Fi… ') + (s.total > 0 ? Math.round(s.got / s.total * 100) + '%' : '') : w.OESTT('⬇ Pobieram… ', '⬇ Downloading… ') + (s.total > 0 ? Math.round(s.got / s.total * 100) + '% (' + gb(s.got) + w.OESTT(' z ', ' of ') + gb(s.total) + ')' : '');
      else line = w.OESTT('Brak pliku ' + MODELS[k].name + ' w folderze Modele. Przenieś go tam albo pobierz w apce (' + MODELS[k].size + ', tylko Wi‑Fi).', 'No ' + MODELS[k].name + ' file in the Modele folder. Move it there or download it in the app (' + MODELS[k].size.replace(',', '.') + ', Wi‑Fi only).');
      if (s.error) line = w.OESTT('Pobieranie nie udało się (' + s.error + '). Spróbuj jeszcze raz.', 'Download failed (' + s.error + '). Try again.');
      return {
        klucz: k, linia: line, blad: err || '', trwa: !!s.downloading,
        opcje: [{ v: 'E2B', t: w.OESTT('Gemma 4 E2B – mniejszy, szybszy (2,6 GB)', 'Gemma 4 E2B – smaller, faster (2.6 GB)') }, { v: 'E4B', t: w.OESTT('Gemma 4 E4B – dokładniejszy (3,7 GB)', 'Gemma 4 E4B – more accurate (3.7 GB)') }],
        // bez zgody na folder Modele najpierw „Zezwól” (pobranie mogłoby zrobić drugą kopię); plik z Modele usuwasz sam w Plikach
        zezwol: available() && s.supported !== false && s.access === false && !s.ready,
        pobierz: available() && s.supported !== false && s.access !== false && !s.ready && !s.downloading, anuluj: !!s.downloading, usun: !!s.ready && !shared,
        prompt: COMMON, agenci: Object.keys(AGENTS).map(function (id) { return { id: id, nazwa: w.OESTT(AGENTS[id].nazwa[0], AGENTS[id].nazwa[1]), instrukcja: AGENTS[id].instrukcja }; })
      };
    });
  }
  // akcja przycisku panelu: 'download' albo 'remove' (usunięcie i anulowanie pobierania pytają okienkiem apki); zwraca tekst błędu albo ''
  function akcja(a) {
    return (a === 'remove' ? w.OESTPytaj(w.OESTT('Usunąć plik modelu z telefonu?', 'Remove the model file from the phone?')) : Promise.resolve(true)).then(function (ok) {
      if (!ok) return '';
      return (a === 'download' ? download() : a === 'allow' ? allowFiles() : remove()).then(function () { return ''; }, function (e) { return w.OESTBledy ? w.OESTBledy.text(e) : e.message; });
    });
  }
  w.OESTModel = { MODELS: MODELS, COMMON: COMMON, AGENTS: AGENTS, available: available, wczytaj: wczytaj, status: status, download: download, remove: remove, ready: ready, agent: agent, opiszZdjecie: opiszZdjecie, czytajKartke: czytajKartke, translate: translate, czat: czat, rozmowa: rozmowa, nowaRozmowa: nowaRozmowa, configure: configure, allowFiles: allowFiles, missingNumbers: missingNumbers, key: key, setKey: setKey, panel: panel, akcja: akcja };
})(window);
