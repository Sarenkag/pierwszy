// prz01: kody rzucane w apce mają w słowniku zdanie po polsku i po angielsku, więc człowiek nie widzi surowego kodu
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const Bledy=require('../../moduly/bledy/bledy.js');
const KODY=['WEATHER_HTTP','WEATHER_DATA','VANTIFY_SENT','SILENT_TIMEOUT','FILE_PROPS','MODEL_AGENT','COPY_UNAVAILABLE','NEWS_RSS','NEWS_HTTP','REPORT_NAME','REPORT_UPLOAD','REPORT_DRIVE','REPORT_DATA','REPORT_TEMPLATE_MIDDLE','REPORT_TEMPLATE_FRAME','SYNC_ADAPTER','NO_WORKER','FLUSH_ZONE','PHOTO_MISSING'];

test('każdy z tych kodów ma zdanie bez surowego kodu, po polsku i po angielsku',()=>{
  assert.equal(KODY.length,19);
  for(const kod of KODY){
    for(const jezyk of ['pl','en']){
      const zdanie=Bledy.text(Error(kod),jezyk);
      assert.ok(!zdanie.includes(kod),kod+': '+jezyk+' – zdanie zawiera surowy kod: '+zdanie);
    }
  }
});

test('zdanie polskie każdego z tych kodów różni się od angielskiego',()=>{
  for(const kod of KODY) assert.notEqual(Bledy.text(Error(kod),'pl'),Bledy.text(Error(kod),'en'),kod);
});
