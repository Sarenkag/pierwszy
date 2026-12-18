#!/usr/bin/env node
// Buduje jeden plik bota do wklejenia w Apps Script (projekt „OEST bot Vantify”): app/www/vantify-akcje.js (te same funkcje
// zapytań co apka) + tools/bot-vantify/bot.js. Użycie: node tools/bot-vantify/zbuduj.cjs [plik-wynikowy] (domyślnie OEST-bot-Vantify.gs).
const fs = require("node:fs"), path = require("node:path"), { execSync } = require("node:child_process");
const ROOT = path.resolve(__dirname, "..", "..");
function zbuduj() {
  const wejscia = [["app/www/vantify-akcje.js", path.join(ROOT, "app/www/vantify-akcje.js")], ["tools/bot-vantify/bot.js", path.join(__dirname, "bot.js")]];
  for (const [nazwa, sciezka] of wejscia) {
    if (!fs.existsSync(sciezka)) throw new Error("Brak pliku wejściowego " + nazwa + ": " + sciezka + ". (Missing input file " + nazwa + ": " + sciezka + ".)");
  }
  let wersja = "";
  try { wersja = execSync("git rev-parse --short HEAD", { cwd: ROOT, encoding: "utf8", timeout: 10000 }).trim(); }
  catch (e) { console.error("Nie udało się odczytać commitu z gita – buduję bez oznaczenia wersji. (Could not read the commit from git – building without a version stamp.)"); }
  return "// OEST bot Vantify – plik zbudowany (tools/bot-vantify/zbuduj.cjs" + (wersja ? ", commit " + wersja : "") + "). Nie edytować tutaj: zmiany w repo.\n" +
    "// ===== app/www/vantify-akcje.js =====\n" + fs.readFileSync(wejscia[0][1], "utf8") + "\n" +
    "// ===== tools/bot-vantify/bot.js =====\n" + fs.readFileSync(wejscia[1][1], "utf8");
}
if (require.main === module) {
  try { const out = path.resolve(process.argv[2] || "OEST-bot-Vantify.gs"); fs.writeFileSync(out, zbuduj()); console.log("Zapisano " + out); }
  catch (e) { console.error(e.message || String(e)); process.exitCode = 1; }
}
module.exports = { zbuduj };
