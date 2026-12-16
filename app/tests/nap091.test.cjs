// nap091: tools/bot-vantify/zbuduj.cjs – awaria gita nie jest połykana (widoczny komunikat PL+EN, build bez znaczka commitu),
// a brakujący plik wejściowy daje czytelny błąd PL+EN zamiast surowego stack trace ENOENT.
const { test } = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { zbuduj } = require("../../tools/bot-vantify/zbuduj.cjs");
const AKCJE = path.resolve(__dirname, "..", "..", "app", "www", "vantify-akcje.js");

test("git niedostępny: build trwa, widoczny komunikat PL+EN, plik bez znaczka commitu", () => {
  const sciezka0 = process.env.PATH, err0 = console.error, bledy = [];
  console.error = s => bledy.push(String(s));
  let wynik;
  try { process.env.PATH = ""; wynik = zbuduj(); }
  finally { process.env.PATH = sciezka0; console.error = err0; }
  assert.equal(bledy.length, 1, "komunikat o awarii gita jest widoczny");
  assert.match(bledy[0], /Nie udało się odczytać commitu z gita/);
  assert.match(bledy[0], /Could not read the commit from git/);
  const naglowek = wynik.split("\n")[0];
  assert.ok(naglowek.includes("plik zbudowany (tools/bot-vantify/zbuduj.cjs)"));
  assert.ok(!naglowek.includes("commit"), "bez znaczka commitu, gdy git zawiodł");
  assert.ok(wynik.includes("===== app/www/vantify-akcje.js =====") && wynik.includes("===== tools/bot-vantify/bot.js ====="));
});

test("brakujący plik wejściowy: czytelny błąd PL+EN, nie surowy ENOENT", () => {
  const exists0 = fs.existsSync;
  fs.existsSync = p => (path.resolve(String(p)) === AKCJE ? false : exists0(p));
  try {
    assert.throws(() => zbuduj(), e => e instanceof Error && /Brak pliku wejściowego app\/www\/vantify-akcje\.js/.test(e.message) && /Missing input file/.test(e.message) && !/ENOENT/.test(e.message));
  } finally { fs.existsSync = exists0; }
});