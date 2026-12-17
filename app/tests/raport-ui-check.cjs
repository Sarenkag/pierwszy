const { wpisz, wybierz, ptaszek, wartosc, zdjecia, odpowiedzOkno, sesjaGoogle } = require('./ionic-pomoc.cjs');
// ZASADA (Grzegorz, 04/11/2026; PROD-023): każdy raport idzie w dwóch wersjach, Word i PDF, z tego samego wzoru (basic form / formularz firmy).
// Ten test otwiera KAŻDĄ inspekcję EFA-INS z faktycznej listy PPM (window.OEST_PPM.tasks z app/www/ppm.js, nie komentarze w kodzie),
// wypełnia ją jak użytkownik, naciska Wyślij z domyślnymi ustawieniami ⚙ i sprawdza, że w kolejce jest i PDF, i Word, i że pliki da się otworzyć.
// Brak formularza / przycisku Wyślij albo inspekcja, której test nie umie wypełnić = FAIL (QG-002: pominięcie scenariusza nie jest sukcesem).
// EFA-INS-024 (Water Temperature Checks TB): 22 wymagane pomiary, treść Word i PDF sprawdzana wartość po wartości.
// Flushing: formularz firmy + basic form w Wordzie. Uruchamiany w Quality Gate (G2) przed budową APK.
// Szybkość (Grzegorz 07/11/2026, „Tak, przyspiesz”): zamiast stałego czekania test czeka na konkretny stan (formularz gotowy,
// raport z PDF i Word w kolejce). Limit dla raportu zostaje taki jak był: 3,5 s od „Wyślij”, inaczej FAIL jak dotąd.
// Inspekcje idą po kilka naraz (OEST_RAPORT_NARAZ, domyślnie 3), każda w osobnym kontekście przeglądarki = osobne dane, jak dotąd.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const { chromium } = require('./przegladarka.cjs'), root = path.resolve(__dirname, '../www');
const { inspections, tasks } = require('./ppm-lista.cjs'), { docxText, docxHighlighted, docxImages, pdfText, pdfPages, pdfImages, includesFlat } = require('./raport-tresc.cjs');
const JPG = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');
const server = http.createServer((req, res) => {
  const p = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(p, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8'); res.end(b); });
});
const ids = inspections(root), PPM = tasks(root);
// Pomiar o wartości w zakresie dla rodzaju wylotu (hot > 50°C, cold < 20°C, TMV 38–43°C); każda wartość inna, żeby sprawdzić kolejność w raporcie.
const NARAZ = Math.max(1, +(process.env.OEST_RAPORT_NARAZ || 3)), RAPORT_MS = 3500; // RAPORT_MS = dawne stałe czekanie po „Wyślij”, teraz górny limit
// raport w kolejce: ostatni wpis ma i PDF, i Word (ten sam odczyt IndexedDB co niżej)
const queued = () => new Promise(res => { const rq = indexedDB.open('inspekcje', 1); rq.onsuccess = () => { try { const g = rq.result.transaction('queue').objectStore('queue').getAll(); g.onsuccess = () => { const l = g.result[g.result.length - 1]; res(!!(l && (l.files || []).some(f => /\.pdf$/.test(f.name)) && (l.files || []).some(f => /\.docx$/.test(f.name)))); }; g.onerror = () => res(false); } catch (e) { res(false); } }; rq.onerror = () => res(false); });
const reading = (kind, i) => kind === 'hot' ? String(51.5 + i) : kind === 'cold' ? String(2 + i * 0.5) : String(39 + i / 10);
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); let browser, checked = 0; const bad = [], done = [], content = [], czasy = [];
  try {
    browser = await chromium.launch({ headless: true, ...(process.env.OEST_BROWSER_PATH ? { executablePath: process.env.OEST_BROWSER_PATH } : {}) });
    const one = async id => {
      const ctx = await browser.newContext({ viewport: { width: 412, height: 900 }, serviceWorkers: 'block' }), pg = await ctx.newPage(), errs = [];
      pg.on('pageerror', e => errs.push(e.message));
      await ctx.addInitScript(s => { localStorage.setItem('oest.account', JSON.stringify({ provider: 'local', id: 't', email: 'demo@example.com', first: 'Greg', last: 'Sarna' })); localStorage.setItem('insp.cfg', JSON.stringify({ insp: 'G. Sarna', email: 'demo@example.com' })); sessionStorage.setItem('oest.gsess', s); }, sesjaGoogle());
      await pg.goto('http://127.0.0.1:' + server.address().port + '/inspekcje/index.html#ppm=' + id); await pg.waitForLoadState('networkidle'); await pg.locator('#toQueue').waitFor({ state: 'visible', timeout: 1500 }).catch(() => {});
      if (!(await pg.locator('#toQueue').isVisible().catch(() => false))) { bad.push(id + ': brak formularza z przyciskiem Wyślij dla inspekcji z listy PPM' + (errs.length ? ' (' + errs.join(' | ') + ')' : '')); await ctx.close(); return; }
      const flush = await pg.locator('[data-flcam]').count(), temps = await pg.locator('#tempList ion-input[data-t]').count();
      if (await pg.locator('#sendCfg').isVisible().catch(() => false)) { await pg.click('#sendCfg'); await pg.waitForTimeout(300); const q = pg.locator('[data-sn="q"]:not([disabled])'); if (await q.count()) { await ptaszek(q); const assert = require('node:assert/strict'); assert.equal(await q.evaluate(e => e.checked), true, 'Opcja raportu zaznaczona'); } await pg.click('.oest-ask [data-a="ok"]'); await pg.waitForTimeout(300); }
      if (await pg.locator('#flWeek').isVisible().catch(() => false)) await wybierz(pg, '#flWeek', '1'); // tydzień: ion-select (Formularz.vue)
      let expectTemps = null;
      if (temps) {
        // formularz pomiarów: wszystkie pola jak na kartce firmy (EFA-INS-024: 22 wyloty)
        const slots = (PPM.find(t => t.id === id) || {}).form ? await pg.evaluate(f => (window.OEST_PPM.forms[f] || {}).slots || [], PPM.find(t => t.id === id).form) : [];
        if (slots.length !== temps) bad.push(id + ': formularz ma ' + temps + ' pól, a wzór ' + slots.length + ' wylotów');
        expectTemps = slots.map((s, i) => ({ name: s[0], kind: s[1], value: reading(s[1], i) }));
        for (let i = 0; i < temps; i++) await wpisz(pg.locator('#tempList ion-input[data-t="' + i + '"]'), expectTemps[i] ? expectTemps[i].value : '20');
        // data inspekcji w innym miesiącu niż dziś: w formularzu firmy zaznaczony ma być rok i miesiąc tej daty, nic na stałe (Grzegorz 09/11/2026)
        await pg.evaluate(() => { const d = document.getElementById('dzien'); d.value = '2026-03-15'; d.dispatchEvent(new Event('input', { bubbles: true })); d.dispatchEvent(new Event('change', { bubbles: true })); });
        const hint = await pg.locator('#formHint').textContent();
        if (!new RegExp('Wpisano ' + temps + '/' + temps + '\\.').test(hint) || /Poza zakresem/.test(hint)) bad.push(id + ': po wpisaniu ' + temps + ' pomiarów w zakresie formularz pokazuje: ' + hint);
      }
      else if (flush) { await zdjecia(pg, '[data-flcam="0"]', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: JPG }); await pg.waitForTimeout(600); } // zdjęcie kranu: moduł aparatu (Ionic)
      // inspekcja z kartki: formularz dodaje się przyciskiem „Formularz” (zwykłe zdjęcie to nie formularz – Grzegorz 12/11/2026)
      else if ((PPM.find(t => t.id === id) || {}).form === 'folder' && await pg.locator('#shCamIn').count()) { await zdjecia(pg, '#shCamIn', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: JPG }, 'Dodaj z galerii'); await pg.waitForTimeout(600); } // kafelek Formularz → „Dodaj z galerii”
      else if (await pg.locator('#galIn').count()) { await zdjecia(pg, '#galIn', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: JPG }); await pg.waitForTimeout(600); }
      if (await pg.locator('#toQueue').evaluate(e => e.disabled)) { const ok = pg.locator('[data-allok], #allOk, button:has-text("Wszystko OK")').first(); if (await ok.count()) await ok.click().catch(() => {}); await pg.waitForTimeout(300); }
      if (await pg.locator('#toQueue').evaluate(e => e.disabled)) /* ion-button: właściwość disabled */ { bad.push(id + ': Wyślij zablokowane – test nie umie wypełnić tej inspekcji (' + (await pg.locator('#formHint').textContent().catch(() => '')) + ')'); await ctx.close(); return; }
      await odpowiedzOkno(pg); // Water Feature: po zdjęciu kartki otwiera się „Odczyt kartki nie udał się…” (brak Gemma) i zostaje nad „Wyślij” – odpowiadamy „OK”
      const t0 = Date.now(); await pg.click('#toQueue'); let naCzas = false; while (!naCzas && Date.now() - t0 < RAPORT_MS) { naCzas = await pg.evaluate(queued).catch(() => false); if (!naCzas) await pg.waitForTimeout(100); } czasy.push(Date.now() - t0); // czekanie na wynik obietnicy (waitForFunction brał samą obietnicę za „prawdę”)
      if (!naCzas) { bad.push(id + ': Wyślij nie dodało raportu (PDF + Word) do kolejki w ' + RAPORT_MS + ' ms' + (errs.length ? ' (' + errs.join(' | ') + ')' : '')); await ctx.close(); return; } // limit jak dawne stałe czekanie: przekroczenie = FAIL
      await pg.waitForTimeout(200);
      const files = await pg.evaluate(() => new Promise(res => { const rq = indexedDB.open('inspekcje', 1); rq.onsuccess = () => { try { const g = rq.result.transaction('queue').objectStore('queue').getAll(); g.onsuccess = () => { const last = g.result[g.result.length - 1]; if (!last) return res(null); const b64 = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); }; res((last.files || []).map(f => ({ name: f.name, data: f.bytes ? b64(f.bytes) : '' }))); }; } catch (e) { res(null); } }; rq.onerror = () => res(null); }));
      await ctx.close();
      if (!files) { bad.push(id + ': Wyślij nie dodało raportu do kolejki' + (errs.length ? ' (' + errs.join(' | ') + ')' : '')); return; }
      checked++; done.push(id);
      const names = files.map(f => f.name), pdf = files.filter(f => f.name.endsWith('.pdf')), word = files.filter(f => f.name.endsWith('.docx'));
      if (!pdf.length || !word.length) bad.push(id + ': ' + JSON.stringify(names));
      if (flush > 1 && /Flushing/i.test(names.join()) && word.length < 2) bad.push(id + ' (Flushing: formularz + basic form w Wordzie): ' + JSON.stringify(names));
      // każdy plik musi się otworzyć: PDF z co najmniej jedną stroną, Word z treścią; inspekcja „z folderu” (skan kartki, PROD-023) – zdjęcie kartki w obu plikach
      const folder = (PPM.find(t => t.id === id) || {}).form === 'folder';
      const txt = { pdf: [], word: [] };
      for (const f of pdf) { const b = Buffer.from(f.data, 'base64'); try { if (pdfPages(b) < 1) throw Error('0 stron'); if (folder && !pdfImages(b)) throw Error('brak zdjęcia kartki'); txt.pdf.push(pdfText(b)); } catch (e) { bad.push(id + ': PDF ' + f.name + ' nie jest poprawnym raportem (' + e.message + ')'); } }
      for (const f of word) { const b = Buffer.from(f.data, 'base64'); try { const t = docxText(b), im = docxImages(b); if (!t.trim() && !im) throw Error('ani tekstu, ani zdjęcia'); if (folder && !im) throw Error('brak zdjęcia kartki'); txt.word.push(t); } catch (e) { bad.push(id + ': Word ' + f.name + ' nie jest poprawnym raportem (' + e.message + ')'); } }
      if (expectTemps) {
        // treść: wszystkie pomiary w kolejności tabeli formularza firmy – w Wordzie i w PDF (PDF rysowany z tego samego formularza, 08/11/2026), podpis
        const W = '\n' + txt.word.join('\n') + '\n', P = '\n' + txt.pdf.join('\n') + '\n';
        for (const [nazwa, T] of [['Word', W], ['PDF', P]]) { let at = 0; for (const t of expectTemps) { const re = new RegExp('(^|[^0-9.,])' + t.value.replace(/\./g, '\\.') + '\\s*°\\s*C', 'g'); re.lastIndex = at; const m = re.exec(T), k = m ? m.index + m[1].length : -1; /* odczyt jako „2°C” w środku „grupy” ramki basic (Grzegorz 27/11/2026, zamiast tabeli QHS-031), w kolejności wylotów */ if (k < 0) { bad.push(id + ': ' + nazwa + ' nie zawiera pomiaru ' + t.name + ' (' + t.kind + ') = ' + t.value + ' w kolejności tabeli'); break; } at = k + t.value.length + 1; } }
        for (const f of word) { const h = docxHighlighted(Buffer.from(f.data, 'base64')).filter(t => /^(20\d\d|January|February|March|April|May|June|July|August|September|October|November|December)$/.test(t)); const ok = h.length > 0 && h.every(t => t === '2026' || t === 'March') && h.includes('2026') && h.includes('March'); if (!ok) bad.push(id + ': Word – zaznaczone w tabeli lat/miesięcy: ' + (h.join(', ') || 'nic') + ', a data inspekcji to 15/03/2026 (ma być tylko 2026 i March)'); }
        if (!includesFlat(W, 'G. Sarna')) bad.push(id + ': Word bez podpisu inżyniera');
        if (!includesFlat(P, 'G. Sarna')) bad.push(id + ': PDF bez podpisu inżyniera');
        content.push(id + ' (' + expectTemps.length + ' pomiarów w Word i PDF)');
      }
      if (errs.length) bad.push(id + ' błędy strony: ' + errs.join(' | '));
    };
    const kolejka = [...ids]; await Promise.all(Array.from({ length: NARAZ }, async () => { while (kolejka.length) await one(kolejka.shift()); }));
    const kol = id => ids.indexOf(id); done.sort((a, b) => kol(a) - kol(b)); content.sort();
    console.log('czas od Wyślij do raportu w kolejce: max ' + Math.max(0, ...czasy) + ' ms (limit ' + RAPORT_MS + ' ms), ' + NARAZ + ' inspekcje naraz');
    assert.ok(ids.length > 0, 'pusta lista inspekcji PPM');
    assert.deepEqual(bad, [], 'inspekcje z błędem raportu (Word + PDF):\n' + bad.join('\n'));
    assert.equal(checked, ids.length, 'sprawdzono ' + checked + ' z ' + ids.length + ' inspekcji z listy PPM');
    console.log('raport-ui-check: ' + checked + ' inspekcji, każda ma Word i PDF: ' + done.join(' ') + ' | treść sprawdzona: ' + (content.join(', ') || '—'));
  } finally { if (browser) await browser.close(); await new Promise(r => server.close(r)); }
})().catch(e => { console.error(e); process.exitCode = 1; });
