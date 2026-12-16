// nap009: awaria Vantify przy zamykaniu po wysłaniu Job Sheetu – przebieg po odstępcie domyka zlecenie zapamiętanym
// plikiem, bez drugiej wysyłki tego samego PDF (wcześniej ponowna próba wysyłała plik raz jeszcze).
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm");
const { zbuduj } = require("../../tools/bot-vantify/zbuduj.cjs");
const API = "https://savillsuk-api.cafm.vantify.com", SITE = "/sites/6324/jobs/";
const A = require("../www/vantify-akcje.js");
const BOT = (() => { const c = { console }; vm.createContext(c); vm.runInContext(zbuduj(), c); return c.BOT; })();
const PDF = { name: "JOB SHEET REACTIVE Assemble parcel trolley 27112026 3084999.pdf", size: 3, bytes: () => [1, 2, 3] };

// udawany Vantify: zlecenia {nr: {status, files}}; o.awariaComplete = Complete zwraca 503 (awaria sieci)
function vantify(jobs, o) {
  const calls = [];
  function http(m, url) {
    calls.push({ m, url });
    const u = url.replace(API, "");
    // mock pomija dane logowania; to pole odpowiedzi wymaga bot.js, wartość to placeholder
    if (m === "POST" && u === "/auth") return { code: 200, text: '{"token":"t"}' };
    if (url.startsWith("https://storage.googleapis.com/")) return { code: 204, text: "" };
    let r;
    if (m === "GET" && (r = new RegExp("^" + SITE + "(\\d+)$").exec(u))) {
      const j = jobs[r[1]];
      if (!j) return { code: 404, text: "{}" };
      const l = { files: { href: API + SITE + r[1] + "/files" } };
      if (j.status === "acknowledged") l.commence = { href: API + SITE + r[1] + "/workflow/operation/commence" };
      if (j.status === "acknowledged" || j.status === "commenced") l.complete = { href: API + SITE + r[1] + "/workflow/operation/complete" };
      return { code: 200, text: JSON.stringify({ id: Number(r[1]), status: j.status, is_final_status: j.status === "completed", summary: "Assemble parcel trolley", requiredDocumentTypes: { count: 1, documentTypes: [{ id: 1, _links: { self: { href: "/documenttypes/1" } } }] }, _links: l }) };
    }
    if (m === "GET" && (r = new RegExp("^" + SITE + "(\\d+)/files$").exec(u))) return { code: 200, text: JSON.stringify({ files: jobs[r[1]].files || [] }) };
    if (m === "POST" && u === "/files") return { code: 201, text: JSON.stringify({ _links: { file: { href: API + "/files/999" }, remote: { href: "https://storage.googleapis.com/bucket" } }, policy: {} }) };
    if (m === "POST" && (r = new RegExp("^" + SITE + "(\\d+)/workflow/operation/(commence|complete)$").exec(u))) {
      if (r[2] === "complete" && o.awariaComplete) return { code: 503, text: "" };
      jobs[r[1]].status = r[2] === "commence" ? "commenced" : "completed";
      return { code: 204, text: "" };
    }
    return { code: 500, text: "" };
  }
  return { calls, http, wysylki: () => calls.filter(c => c.m === "POST" && (c.url === API + "/files" || c.url.startsWith("https://storage.googleapis.com/"))).length };
}

function env(V, o) {
  const props = o.props || {}, mails = [], logs = [];
  return { mails, logs, props, e: {
    dry: false, now: () => o.now,
    props: { get: k => props[k] || null, set: (k, v) => { props[k] = v; } },
    szukaj: () => [{ subject: "Your issue has been assigned - 3084999" }], stop: () => false,
    dysk: nr => (o.dysk || {})[nr] || null, http: V.http,
    mail: (t, b) => mails.push({ t, b }), log: s => logs.push(s)
  } };
}

test("Awaria przy Complete: po odstępcie bot domyka zlecenie zapamiętanym Job Sheetem, bez drugiej wysyłki PDF", () => {
  const jobs = { 3084999: { status: "acknowledged", files: [] } }, o = { awariaComplete: true };
  const V = vantify(jobs, o), props = {}, t0 = Date.parse("2026-12-15T10:00:00Z");
  const E1 = env(V, { now: t0, props, dysk: { 3084999: PDF } });
  BOT.run(E1.e, A);
  assert.equal(E1.mails.length, 1, "jeden mail o awarii");
  assert.match(E1.mails[0].t, /nie odpowiada/);
  assert.equal(V.wysylki(), 2, "PDF wysłany raz: POST /files + storage");
  o.awariaComplete = false;
  const E2 = env(V, { now: t0 + 31 * 60e3, props, dysk: { 3084999: PDF } });
  BOT.run(E2.e, A);
  assert.equal(V.wysylki(), 2, "przebieg po odstępcie nie wysyła Job Sheetu drugi raz");
  assert.equal(jobs[3084999].status, "completed");
  assert.equal(E2.mails.length, 1);
  assert.match(E2.mails[0].t, /#3084999 zamknięte/);
});

test("Po awarii i zniknięciu PDF z Dysku: zapamiętany Job Sheet domyka zlecenie zamiast czekać w nieskończoność", () => {
  const jobs = { 3084999: { status: "acknowledged", files: [] } }, o = { awariaComplete: true };
  const V = vantify(jobs, o), props = {}, t0 = Date.parse("2026-12-15T10:00:00Z");
  BOT.run(env(V, { now: t0, props, dysk: { 3084999: PDF } }).e, A);
  o.awariaComplete = false;
  const E2 = env(V, { now: t0 + 31 * 60e3, props });
  BOT.run(E2.e, A);
  assert.equal(V.wysylki(), 2, "bez drugiej wysyłki");
  assert.equal(jobs[3084999].status, "completed");
  assert.match(E2.mails[0].t, /#3084999 zamknięte/);
});

test("Nieoczekiwany błąd po wysłaniu Job Sheetu: stan zostaje zapisany, ponowna próba domyka bez drugiej wysyłki PDF", () => {
  const jobs = { 3084999: { status: "acknowledged", files: [] } }, V = vantify(jobs, {}), props = {}, t0 = Date.parse("2026-12-15T10:00:00Z");
  const A2 = Object.assign({}, A, { commence: function () { throw new Error("nieoczekiwany"); } });
  assert.throws(() => BOT.run(env(V, { now: t0, props, dysk: { 3084999: PDF } }).e, A2), /nieoczekiwany/);
  assert.equal(V.wysylki(), 2, "PDF wysłany raz: POST /files + storage");
  const z = (props[BOT.KLUCZ] ? JSON.parse(props[BOT.KLUCZ]) : {}).jobs;
  assert.ok(z && z["3084999"] && z["3084999"].wyslane, "zapamiętany Job Sheet przetrwał nieoczekiwany błąd");
  const E2 = env(V, { now: t0 + 60e3, props });
  BOT.run(E2.e, A);
  assert.equal(V.wysylki(), 2, "ponowna próba nie wysyła Job Sheetu drugi raz");
  assert.equal(jobs[3084999].status, "completed");
  assert.equal(E2.mails.length, 1);
  assert.match(E2.mails[0].t, /#3084999 zamknięte/);
});