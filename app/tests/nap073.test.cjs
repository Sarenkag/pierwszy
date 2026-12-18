// nap073: poprawka z audytu w moduly/notatki/glos.js – gdy wtyczka stopAudio nie oddaje danych, stop kończy się jawnym błędem nagrania (AUDIO_SAVE_FAILED), nie typowym błędem odczytu
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../../moduly/notatki/glos.js');
const zaladuj=w=>{delete require.cache[PLIK];global.window=w;require(PLIK);return w.OESTVoice;};
function nagrywanie(stopAudio){
  const stany=[],nagrania=[];
  const w={
    Capacitor:{isNativePlatform:()=>true,Plugins:{HandoverTools:{startAudio:async()=>({}),stopAudio}}},
    OESTNarzedzia:{b64ToBytes:s=>Uint8Array.from(s,c=>c.charCodeAt(0))}
  };
  const v=zaladuj(w).create({maxMs:5000,onState:on=>stany.push(on),onAudio:m=>nagrania.push(m)});
  return {v,stany,nagrania};
}

test('stopAudio bez danych: stop kończy się jawnym błędem nagrania, nie typowym błędem odczytu',async()=>{
  const {v,stany,nagrania}=nagrywanie(async()=>({}));
  await v.start();
  await assert.rejects(v.stop(),e=>{assert.strictEqual(e.message,'AUDIO_SAVE_FAILED');return true;});
  assert.strictEqual(v.recording,false);
  assert.deepStrictEqual(stany,[true,false]);
  assert.deepStrictEqual(nagrania,[]);
});

test('stopAudio zwraca undefined: stop kończy się jawnym błędem nagrania',async()=>{
  const {v}=nagrywanie(async()=>undefined);
  await v.start();
  await assert.rejects(v.stop(),/AUDIO_SAVE_FAILED/);
  assert.strictEqual(v.recording,false);
});

test('stopAudio z danymi: nagranie przechodzi jak dotąd',async()=>{
  const {v,nagrania}=nagrywanie(async()=>({data:'AAA='}));
  await v.start();
  const m=await v.stop();
  assert.strictEqual(m.kind,'audio');
  assert.deepStrictEqual(nagrania,[m]);
  assert.strictEqual(v.recording,false);
});