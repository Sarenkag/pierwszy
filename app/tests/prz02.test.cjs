"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const strona = fs.readFileSync(path.join(__dirname, "..", "..", "inspekcje", "index.html"), "utf8");
const wiersze = strona.split(/\r?\n/);
const liniaTeksty = '<script src="../teksty.js"></script>';

test("prz02: strona inspekcji wczytuje teksty.js raz, po bledy.js i przed home.js", () => {
  const pasujace = wiersze.filter((w) => w.includes(liniaTeksty));
  assert.equal(pasujace.length, 1, "linia z teksty.js musi występować dokładnie raz");

  const iTeksty = wiersze.findIndex((w) => w.includes(liniaTeksty));
  const iBledy = wiersze.findIndex((w) => w.includes('<script src="../moduly/bledy/bledy.js">'));
  const iHome = wiersze.findIndex((w) => w.includes('<script src="../home.js">'));

  assert.ok(iBledy !== -1, "bledy.js zniknął ze strony inspekcji");
  assert.ok(iHome !== -1, "home.js zniknął ze strony inspekcji");
  assert.ok(iTeksty > iBledy, "teksty.js musi stać po bledy.js");
  assert.ok(iTeksty < iHome, "teksty.js musi stać przed home.js");
});