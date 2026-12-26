// Pasek telefonu: treść nie wchodzi pod zegar i baterię, tekst nie wychodzi poza krawędź ekranu,
// przycisk nie jest mniejszy niż 24 px (WCAG 2.2, 2.5.8). 11 ekranów na 412, 360, 320 px i w poziomie.
// Wysokość paska podajemy tak jak Capacitor (SystemBars): zmienna --safe-area-inset-top. Wynik NIE zastępuje sprawdzenia na telefonie.
// Uruchomienie: node app/tests/pasek-telefonu-ui-check.cjs (po npm run copy-web); OEST_WWW=katalog → inna kopia strony.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('./przegladarka.cjs');
const root = path.resolve(process.env.OEST_WWW || path.join(__dirname, '../www'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(p, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', TYPES[path.extname(p)] || 'application/octet-stream'); res.end(b); });
});
const PASEK = 48;
const EKRANY = ['index.html#home', 'index.html#ppm', 'index.html#cal', 'index.html#settings', 'index.html#reactive', 'index.html#keys',
  'index.html#handover', 'index.html#powertrace', 'index.html#questions', 'index.html#zdjecia', 'inspekcje/index.html#ppm=EFA-INS-025'];
const UKLADY = [['412', 412, 915], ['360', 360, 740], ['320', 320, 640], ['poziomo', 915, 412]];
const fails = []; let passed = 0;
const check = (ok, msg) => { if (ok) passed++; else fails.push(msg); };

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const B = 'http://127.0.0.1:' + server.address().port + '/'; let browser;
  try {
    browser = await chromium.launch({ headless: true, ...(process.env.OEST_BROWSER_PATH ? { executablePath: process.env.OEST_BROWSER_PATH } : {}) });
    await Promise.all(UKLADY.map(async ([uklad, width, height]) => {
      const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
      await ctx.addInitScript(pasek => {
        if (location.protocol !== 'http:') return;
        if (!localStorage.getItem('oest.account')) localStorage.setItem('oest.account', JSON.stringify({ provider: 'local', id: 't', email: '', name: 'Test', t: 1 }));
        const ustaw = () => document.documentElement && (document.documentElement.style.setProperty('--safe-area-inset-top', pasek + 'px'), true);
        if (!ustaw()) new MutationObserver((m, o) => { if (ustaw()) o.disconnect(); }).observe(document, { childList: true });
      }, PASEK);
      const pg = await ctx.newPage();
      for (const e of EKRANY) {
        await pg.goto('about:blank'); await pg.goto(B + e); await pg.waitForTimeout(900);
        const w = await pg.evaluate(pasek => {
          const all = []; const idz = r => { for (const el of r.querySelectorAll('*')) { all.push(el); if (el.shadowRoot) idz(el.shadowRoot); } }; idz(document);
          const widac = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0 && r.bottom > 0 && r.right > 0 && el.checkVisibility(); };
          const nazwa = el => (el.id ? '#' + el.id : el.tagName.toLowerCase()) + ' "' + (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 22).replace(/\n/g, ' ') + '"';
          const V = all.filter(widac), tekst = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
          const klik = V.filter(el => el.matches('button,a[href],ion-button,ion-item[button],[role=button],input,select,textarea,ion-segment-button,ion-tab-button')
            && !(el.getRootNode() instanceof ShadowRoot) && !el.parentElement?.closest('ion-button,button,ion-segment-button'));
          return {
            elementy: V.filter(tekst).length,
            podZegarem: V.filter(el => (tekst(el) || /^(BUTTON|A|INPUT|IMG|svg)$/.test(el.tagName)) && el.getBoundingClientRect().top < pasek - 1).map(nazwa),
            pozaKrawedzia: V.filter(el => {
              if (!tekst(el)) return false;
              for (let a = el; (a = a.parentElement || a.getRootNode().host);) if (a !== document.body && /auto|scroll/.test(getComputedStyle(a).overflowX) && a.scrollWidth > a.clientWidth + 1) return false; // pasek celowo przewijany w bok
              for (let a = el; a; a = a.parentElement || a.getRootNode().host) if (getComputedStyle(a).textOverflow === 'ellipsis') return false; // celowy wielokropek
              const r = el.getBoundingClientRect(); return r.right > innerWidth + 2 || r.left < -2;
            }).map(nazwa),
            male: klik.filter(el => { const r = el.getBoundingClientRect(); return r.width < 24 || r.height < 24; }).map(nazwa),
          };
        }, PASEK);
        const g = e.replace(/.*#/, '') + ' (' + uklad + '): ';
        check(w.elementy > 0, g + 'ekran jest pusty, więc test niczego nie sprawdził');
        check(!w.podZegarem.length, g + 'pod zegarem: ' + w.podZegarem.slice(0, 5).join(', '));
        check(!w.pozaKrawedzia.length, g + 'poza krawędzią ekranu: ' + w.pozaKrawedzia.slice(0, 5).join(', '));
        check(!w.male.length, g + 'przycisk mniejszy niż 24 px: ' + w.male.slice(0, 5).join(', '));
      }
    }));
  } catch (e) { fails.push('przerwane: ' + (e && e.stack || e)); }
  finally { if (browser) await browser.close(); server.close(); }
  console.log('pasek-telefonu-ui-check: ' + passed + ' OK, ' + fails.length + ' błędów');
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
