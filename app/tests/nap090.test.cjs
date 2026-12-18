const { test } = require('node:test'), assert = require('node:assert/strict'), PizZip = require('pizzip');
globalThis.PizZip = PizZip; if (globalThis.window) globalThis.window.PizZip = PizZip;
{ const OWd = require('../../moduly/word/word.js'); OWd.biblioteki({ PizZip, Docxtemplater: require('docxtemplater') }); globalThis.OESTWord = OWd; if (globalThis.window) globalThis.window.OESTWord = OWd; }
require('../../moduly/wzory/wzory.js');
const OW = (globalThis.window || globalThis).OESTWzory;
// nap090: ramka + środek ze znacznikami; zły znacznik = czytelny błąd REPORT_TEMPLATE_*, nie ucięty fragment XML w raporcie
const ramkaXml = '<?xml version="1.0"?><w:document><w:body><w:tbl><w:tr><w:tc><w:p><w:r><w:t>{title}</w:t></w:r></w:p></w:tc></w:tr>'
  + '<w:tr><w:tc><w:p><w:r><w:t>Między</w:t></w:r></w:p></w:tc></w:tr>'
  + '<w:tr><w:tc><w:trHeight w:val="100"/><w:p><w:r><w:t>{details}</w:t></w:r></w:p></w:tc></w:tr>'
  + '<w:tr><w:tc><w:p><w:r><w:t>Works Complete</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>';
const RAMKA_ID = 'basic', SRODEK_ID = 'flush-basic-ta'; // istniejące wpisy WZORY: ustaw() podmienia ich zawartość na testową
function zbuduj(srodekXml, r = ramkaXml) { const z = new PizZip(); z.file('word/document.xml', r); OW.ustaw(RAMKA_ID, Buffer.from(z.generate({ type: 'uint8array', compression: 'DEFLATE' }))); const m = new PizZip(); m.file('word/document.xml', srodekXml); OW.ustaw(SRODEK_ID, Buffer.from(m.generate({ type: 'uint8array', compression: 'DEFLATE' }))); return OW.bajty; }
const srodek = (ciało) => '<?xml version="1.0"?><w:document><w:body><w:p><w:r><w:t>Grupy</w:t></w:r></w:p>' + ciało + '<w:sectPr/></w:body></w:document>';
const dol = '<w:p><w:pPr><w:pStyle w:val="DOL_RAMKI"/></w:pPr></w:p><w:p><w:r><w:t>Dół</w:t></w:r></w:p>'; // znacznik DOL_RAMKI: treść po nim trafia do dolnego wiersza ramki
const rzedy = (x) => (x.match(/<w:tr[ >]/g) || []).length;
test('środek bez <w:body i bez <w:sectPr: błąd REPORT_TEMPLATE_MISSING zamiast uciętego fragmentu', () => {
  const bajty = zbuduj('<w:tbl><w:tr><w:tc><w:p>Dane</w:p></w:tc></w:tr></w:tbl>');
  assert.throws(() => bajty(SRODEK_ID), /REPORT_TEMPLATE_MISSING/);
});
test('brak zamykającego </w:p> po DOL_RAMKI: błąd REPORT_TEMPLATE_MISSING zamiast powielonego fragmentu XML', () => {
  const bajty = zbuduj(srodek('<w:p><w:pPr><w:pStyle w:val="DOL_RAMKI"/></w:pPr></w:p')); // środkowy akapit bez </w:p>
  assert.throws(() => bajty(SRODEK_ID), /REPORT_TEMPLATE_MISSING/);
});
test('środek z DOL_RAMKI: dwa wiersze ramki (góra + dół), tekst dolnej treści zostaje w raporcie', () => {
  const bajty = zbuduj(srodek('<w:p><w:r><w:t>Dół</w:t></w:r></w:p>' + dol));
  const x = new PizZip(bajty(SRODEK_ID)).file('word/document.xml').asText();
  assert.equal(rzedy(x), 4); // {title}, góra (Grupy), dół (Dół), Works Complete – wiersze środkowe ramki zastąpione
  assert.ok(x.includes('Dół'));assert.ok(!x.includes('Między'));
});
