// Notatki (moduly/notatki): nagranie → tekst → agent Gemmy „glos”; notatka pisana zostaje przy agencie „uwaga” (30/11/2026).
// Atrapy: rozpoznawanie mowy (OESTVoice) i model (OESTModel); magazyn w pamięci (notatkiPamiecTestowa).
const test = require('node:test');
const assert = require('node:assert');

const agentCalls = [];
global.window = {
  OESTT: (pl) => pl,
  notatkiPamiecTestowa: true,
  Capacitor: { isNativePlatform: () => true },
  OESTVoice: { create: () => ({ busy: false, transcribe: () => Promise.resolve({ text: 'eee szafka została zepsuta' }) }) },
  OESTModel: {
    available: () => true,
    ready: () => Promise.resolve(true),
    agent(id, text, o) { agentCalls.push({ id, text, ctx: o && o.context }); return Promise.resolve('The cabinet was found to be broken.'); }
  }
};
require('../../moduly/narzedzia/narzedzia.js');
require('../../moduly/notatki/notatki.js');
const N = window.OESTNotatki;

async function gotowa(scope, id) {
  for (let i = 0; i < 200; i++) {
    const n = (await N.list(scope)).find((x) => x.id === id);
    if (n && n.st !== 'busy') return n;
    await new Promise((r) => setTimeout(r, 5));
  }
  throw Error('notatka nie skończyła się zamieniać');
}

test('nagranie: transkrypcja i kontekst idą do agenta „glos”', async () => {
  agentCalls.length = 0;
  const n = await N.addAudio('reactive:1', 'Sofa, L49 Tower A', { blob: {}, ms: 2000 });
  const done = await gotowa('reactive:1', n.id);
  assert.deepStrictEqual(agentCalls, [{ id: 'glos', text: 'eee szafka została zepsuta', ctx: 'Sofa, L49 Tower A' }]);
  assert.strictEqual(done.en, 'The cabinet was found to be broken.');
});

test('notatka pisana: dalej agent „uwaga”', async () => {
  agentCalls.length = 0;
  const n = await N.addText('reactive:1', 'ctx', 'szafka zepsuta');
  await gotowa('reactive:1', n.id);
  assert.strictEqual(agentCalls[0].id, 'uwaga');
});
