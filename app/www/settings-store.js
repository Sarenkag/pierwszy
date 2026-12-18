/* Shared Settings contract. No network, timers or inspection engine in this module. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.OESTSettingsCore = api;
    root.OESTSettings = api.createStore({storage: root.localStorage, account: function () {
      return root.OESTKonto.get(); // moduly/konto
    }, changed: function () { root.dispatchEvent(new CustomEvent('oest:settings-changed')); var S = globalThis.OESTSynchronizacja; if (S) S.zmiana('ustawienia'); }});
    // Synchronizacja telefon ↔ tablet przez Dysk (Grzegorz 05/12/2026; moduly/synchronizacja): profil, grafik, kontakty, poczta, kalendarz,
    // raporty, wygląd, AI. Zostaje w telefonie: konto, licznik zmian, stary profil, kalendarz telefonu (id, konto) i wybrane modele AI.
    var Sy = globalThis.OESTSynchronizacja;
    if (Sy) Sy.dokument('ustawienia', { czytaj: function () { return root.OESTSettings.get(); }, zmien: function (fn) { root.OESTSettings.update(function (s) { fn(s); }); },
      tablice: ['schedules', 'contacts'], pomin: ['owner', 'revision', 'legacyProfile'], pominPola: { calendar: ['nativeCalendarId', 'accountName'], ai: ['visionModel', 'textModel'] } });
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  var N = function () { return globalThis.OESTNarzedzia || require('../../moduly/narzedzia/narzedzia.js'); }; // adres, daty, id: moduly/narzedzia
  var copy = function (v) { return JSON.parse(JSON.stringify(v)); };
  var themes = ['graphite', 'navy', 'light'];
  function fail(code) { throw new Error(code); }
  function email(v) { return !v || N().email(v); } // adres e-mail: moduly/narzedzia
  function date(v) { return N().dataOk(v); } // moduly/narzedzia
  function defaults(owner, account) {
    return {version:1, owner:owner, revision:0,
      profile:{first:account.first || '',last:account.last || '',title:'',position:'',workplace:'',companyEmail:'',privateEmail:'',formSignature:'',photo:'',signatureImage:'',language:'pl'},
      schedules:[],contacts:[],contactsLabel:{id:'',name:'',lastImportedAt:''},
      mail:{managerId:'',engineerId:''},drive:{folderId:'',folderName:'',lastBackupAt:''},
      calendar:{calendarId:'',name:'',exportShifts:false,exportInspections:true,enabled:false,nativeCalendarId:'',accountName:'',weeks:8,workdayMode:'all',groups:['fire','water','elec','mech','sub'],shiftMarkers:false,shiftCalendarId:'',shiftCalendarName:''},
      sync:{preferWifi:true,mobile:'manual',warnMB:null,maxConcurrent:1},
      reports:{language:'en',compression:'readable',photosPerPage:10,formats:['docx','pdf']},
      inspection:{startMode:'empty'},ai:{location:'phone',provider:'local',visionModel:'',textModel:'',cloudModel:'',ocrEnabled:true,autoAnalyzePhotos:true,maxConcurrent:1,autoCloudFallback:false,/* słownik pojęć dla Gemmy (Grzegorz 25/11/2026): doklejany do stałego promptu */glossary:[{pl:'AOV',en:'AOV',note:'automatic opening vent'},{pl:'DB',en:'DB',note:'distribution board'},{pl:'AHU',en:'AHU',note:'air handling unit'},{pl:'TMV',en:'TMV',note:'thermostatic mixing valve'},{pl:'PPM',en:'PPM',note:'planned preventive maintenance'},{pl:'izolator',en:'isolator',note:'local isolating switch, never insulator'},{pl:'kran',en:'tap',note:'never faucet'},{pl:'winda',en:'lift',note:'never elevator'}]},appearance:{language:'pl',theme:'graphite',accent:'default',density:'comfortable',reduceMotion:false},legacyProfile:{}};
  }
  function validate(s, importing) {
    var allowed=['version','owner','revision','profile','schedules','contacts','contactsLabel','mail','drive','calendar','sync','reports','inspection','appearance','ai'];
    if (!importing) allowed.push('legacyProfile');
    Object.keys(s).forEach(function(k){if(allowed.indexOf(k)<0) fail('UNKNOWN_FIELD');});
    if (s.version !== 1 || !s.profile || !s.appearance || !s.sync || !s.reports) fail('SETTINGS_SCHEMA');
    var shape=defaults(s.owner,{});
    ['profile','contactsLabel','mail','drive','calendar','sync','reports','inspection','appearance','ai'].forEach(function(group){
      if(!s[group] || typeof s[group]!=='object' || Array.isArray(s[group])) fail('SETTINGS_SCHEMA');
      Object.keys(s[group]).forEach(function(k){if(!Object.hasOwn(shape[group],k)) fail('UNKNOWN_FIELD');});
      Object.keys(shape[group]).forEach(function(k){if(!Object.hasOwn(s[group],k)) fail('SETTINGS_SCHEMA');});
    });
    Object.keys(s.profile).forEach(function(k){if(typeof s.profile[k]!=='string') fail('PROFILE_VALUE');});
    if (!email(s.profile.companyEmail) || !email(s.profile.privateEmail)) fail('EMAIL_INVALID');
    if (['pl','en'].indexOf(s.profile.language)<0) fail('APPEARANCE');
    ['photo','signatureImage'].forEach(function(k){if(s.profile[k] && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s.profile[k]) || s.profile[k].length>900000)) fail('IMAGE_INVALID');});
    if (s.profile.signatureImage && !s.profile.signatureImage.startsWith('data:image/png;base64,')) fail('SIGNATURE_PNG');
    if (themes.indexOf(s.appearance.theme)<0) fail('THEME');
    if (['pl','en'].indexOf(s.appearance.language)<0 || ['comfortable','compact'].indexOf(s.appearance.density)<0) fail('APPEARANCE');
    if (['default','teal','blue','amber'].indexOf(s.appearance.accent)<0) fail('ACCENT');
    if (s.reports.language!=='en') fail('REPORT_LANGUAGE');
    if (s.reports.compression!=='readable' || s.reports.photosPerPage!==10 || JSON.stringify(s.reports.formats)!=='["docx","pdf"]') fail('REPORT_POLICY');
    if (s.sync.maxConcurrent!==1 || s.sync.preferWifi!==true || ['manual','automatic'].indexOf(s.sync.mobile)<0) fail('TRANSFER_POLICY');
    if (s.sync.warnMB!==null && (!Number.isFinite(s.sync.warnMB)||s.sync.warnMB<=0||s.sync.warnMB>100000)) fail('QUEUE_THRESHOLD');
    if(['empty','allOk','previous'].indexOf(s.inspection.startMode)<0) fail('START_MODE');
    if(s.ai.location!=='phone'||s.ai.autoCloudFallback!==false||s.ai.maxConcurrent!==1||['local','openai','anthropic','gemini'].indexOf(s.ai.provider)<0||typeof s.ai.ocrEnabled!=='boolean'||typeof s.ai.autoAnalyzePhotos!=='boolean')fail('AI_POLICY');
    ['visionModel','textModel','cloudModel'].forEach(function(k){if(typeof s.ai[k]!=='string'||s.ai[k].length>200)fail('AI_MODEL');});
    if(!Array.isArray(s.ai.glossary)||s.ai.glossary.length>500||s.ai.glossary.some(function(g){return !g||typeof g!=='object'||Object.keys(g).some(function(k){return ['pl','en','note'].indexOf(k)<0;})||['pl','en','note'].some(function(k){return typeof g[k]!=='string'||g[k].length>200;})||!g.pl.trim()||!g.en.trim();}))fail('AI_GLOSSARY');
    if(typeof s.calendar.exportShifts!=='boolean'||typeof s.calendar.exportInspections!=='boolean') fail('CALENDAR_POLICY');
    if(typeof s.calendar.shiftCalendarId!=='string'||typeof s.calendar.shiftCalendarName!=='string') fail('CALENDAR_POLICY');
    if(typeof s.calendar.enabled!=='boolean'||typeof s.calendar.shiftMarkers!=='boolean'||typeof s.calendar.nativeCalendarId!=='string'||typeof s.calendar.accountName!=='string'||!Number.isInteger(s.calendar.weeks)||s.calendar.weeks<1||s.calendar.weeks>52||!['all','skip','next'].includes(s.calendar.workdayMode)||!Array.isArray(s.calendar.groups)||s.calendar.groups.some(g=>!['fire','water','elec','mech','sub'].includes(g))) fail('CALENDAR_POLICY');
    if(s.drive.folderId && !/^[a-zA-Z0-9_-]+$/.test(s.drive.folderId)) fail('FOLDER_ID');
    if(!Array.isArray(s.schedules)||!Array.isArray(s.contacts)) fail('SETTINGS_SCHEMA');
    var seen={};
    s.schedules.forEach(function(x){
      if(!date(x.effectiveFrom)||!date(x.anchor)) fail('SCHEDULE_DATE');
      if(seen[x.effectiveFrom]) fail('SCHEDULE_DUPLICATE');seen[x.effectiveFrom]=true;
      if(['weekdays','weekends','4on4'].indexOf(x.kind)<0 || !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.end)) fail('SCHEDULE_TIME');
      if(typeof x.endNextDay!=='boolean' || (!x.endNextDay && x.end<=x.start)) fail('SCHEDULE_TIME');
      if(Object.keys(x).some(function(k){return ['effectiveFrom','anchor','kind','start','end','endNextDay'].indexOf(k)<0;})) fail('UNKNOWN_FIELD');
    });
    var ids=new Set();
    s.contacts.forEach(function(c){
      if(!c.id||typeof c.id!=='string'||ids.has(c.id)||!email(c.email)) fail('CONTACT_INVALID'); ids.add(c.id);
      if(Object.keys(c).some(function(k){return ['id','first','last','email','position','role','labelId','active','kind'].indexOf(k)<0;})) fail('UNKNOWN_FIELD');
      if(c.kind!==undefined && ['person','department'].indexOf(c.kind)<0) fail('CONTACT_INVALID');
      if(['engineer','manager','other'].indexOf(c.role)<0 || typeof c.active!=='boolean') fail('CONTACT_INVALID');
      ['first','last','email','position','labelId'].forEach(function(k){if(typeof c[k]!=='string') fail('CONTACT_INVALID');});
    });
    if (s.contacts.length>2000 || s.schedules.length>500) fail('SETTINGS_LIMIT');
    if(JSON.stringify(s).length>3000000) fail('SETTINGS_LIMIT');
    return s;
  }
  function createStore(opts) {
    var storage=opts.storage;
    function identity(){var a=opts.account();if(!a)fail('ACCOUNT_REQUIRED');return {a:a,id:String(a.id||a.email||'local-preview')};}
    function read(k,d){var v;try{v=storage.getItem(k);}catch(_){fail('STORAGE_READ');}if(v===null)return copy(d);try{return JSON.parse(v);}catch(_){fail('STORAGE_CORRUPT');}}
    function write(k,v){try{storage.setItem(k,JSON.stringify(v));}catch(_){fail('STORAGE_WRITE');}}
    function key(id){return 'oest.settings.v1.'+encodeURIComponent(id);}
    function get(){
      var who=identity(),s=read(key(who.id),null);
      if(s){var d=defaults(who.id,who.a);['contactsLabel','mail','drive','calendar','sync','reports','inspection','appearance','ai'].forEach(function(g){s[g]=Object.assign({},d[g],s[g]);});/* starsze ustawienia bez słownika dostają listę startową */s.profile=Object.assign({privateEmail:'',language:s.appearance&&s.appearance.language==='en'?'en':'pl'},s.profile);validate(s,false);return copy(s);}
      s=defaults(who.id,who.a);
      var migrationOwner=read('oest.settings.legacyOwner',null);
      if(!migrationOwner || migrationOwner===who.id){
        var p=read('oest.profile',{});s.legacyProfile=p;
        ['first','last','title','position'].forEach(function(k){if(typeof p[k]==='string')s.profile[k]=p[k];});
        // Only a distinct second address is a safe business-address suggestion. Never infer personal Gmail as recipient.
        s.profile.companyEmail=typeof p.email2==='string' && email(p.email2) ? p.email2 : '';
        write('oest.settings.legacyOwner',who.id);
      }
      validate(s,false);write(key(who.id),s);return copy(s);
    }
    function bridge(s){
      var c=read('insp.cfg',{}); c.v=c.v||4;
      c.insp=s.profile.formSignature.trim()||[s.profile.first,s.profile.last].filter(Boolean).join(' ');
      c.email=s.profile.companyEmail.trim();
      if(s.profile.workplace)c.site=s.profile.workplace;
      write('insp.cfg',c);
    }
    function update(fn){
      var s=get();fn(s);validate(s,false);s.revision++;write(key(identity().id),s);
      var bridgeError='';try{bridge(s);}catch(e){bridgeError=e.message;}
      if(opts.changed)opts.changed(copy(s));return {state:copy(s),bridgeError:bridgeError};
    }
    function addSchedule(x){return update(function(s){s.schedules.push(copy(x));s.schedules.sort(function(a,b){return a.effectiveFrom.localeCompare(b.effectiveFrom);});});}
    /* Grafik z kalendarza Google (Grzegorz 14/11/2026): jedno źródło = wpisy „SMART WORK” z kalendarza grafiku (calendar.shiftCalendarId, np. „Smart Managed Solutions”).
       Inspekcje PPM idą do osobnego kalendarza (calendar.nativeCalendarId, np. „OEST Inspekcje”).
       Wersje grafiku poniżej to tylko zapas, gdy kalendarz nie jest połączony albo nie obejmuje danego dnia. */
    function shiftKey(id){return 'oest.shifts.calendar.v1.'+encodeURIComponent(id);}
    function calendarShifts(){var c;try{c=read(shiftKey(identity().id),null);}catch(_){return null;}return c&&c.days&&typeof c.days==='object'&&date(c.from)&&date(c.to)?c:null;}
    function setCalendarShifts(c){if(!c||!date(c.from)||!date(c.to)||!c.days||typeof c.days!=='object')fail('CALENDAR_SHIFTS');write(shiftKey(identity().id),c);}
    function step(d,n){return N().dodajDni(d,n);}
    function fromCalendar(day,s){var c=calendarShifts();if(!c||!s.calendar.shiftCalendarId||c.calendarId!==s.calendar.shiftCalendarId||day<c.from||day>c.to)return null;var x=c.days[day],r={kind:'calendar',effectiveFrom:day,anchor:day,work:!!x,start:x?x.start:'',end:x?x.end:'',endNextDay:!!(x&&x.endNextDay)},a,b;
      if(x){a=day;b=day;while(step(a,-1)>=c.from&&c.days[step(a,-1)])a=step(a,-1);while(c.days[step(b,1)])b=step(b,1);r.blockStart=a;r.blockEnd=b;}
      else{a=step(day,1);while(a<=c.to&&!c.days[a])a=step(a,1);if(a<=c.to){b=a;while(c.days[step(b,1)])b=step(b,1);r.blockStart=a;r.blockEnd=b;}}
      return r;}
    function scheduleOn(day){var s=get();return fromCalendar(day,s)||s.schedules.filter(function(x){return x.effectiveFrom<=day;}).at(-1)||null;}
    function importContacts(labelId,contacts){return update(function(s){
      var previous=s.contacts;
      previous.forEach(function(c){if(c.labelId && (c.labelId===labelId || c.labelId===s.contactsLabel.id))c.active=false;}); // wpisy ręczne (bez etykiety) zostają
      contacts.forEach(function(c){
        var old=previous.find(function(p){return p.id===c.id;});
        var fresh={id:c.id,first:c.first||'',last:c.last||'',email:c.email||'',position:c.position||'',role:old?old.role:'engineer',labelId:labelId,active:true};
        if(old)Object.assign(old,fresh);else previous.push(fresh);
      });s.contactsLabel.id=labelId;s.contactsLabel.lastImportedAt=new Date().toISOString();
    });}
    // Jedna lista osób i działów dla całej apki (Grzegorz 07/11): import z Google (też bez e-maila) + wpisy ręczne.
    function nameOf(c){return [c.first,c.last].filter(Boolean).join(' ').trim()||c.email;}
    function people(){var s=get(),out={people:[],departments:[]};s.contacts.forEach(function(c){if(!c.active)return;var n=nameOf(c);if(!n)return;var list=c.kind==='department'?out.departments:out.people;if(list.indexOf(n)<0)list.push(n);});return out;}
    function addEntry(kind,name){name=String(name||'').trim().slice(0,120);if(!name)fail('CONTACT_INVALID');if(['person','department'].indexOf(kind)<0)fail('CONTACT_INVALID');
      return update(function(s){var same=s.contacts.find(function(c){return !c.labelId&&(c.kind||'person')===kind&&nameOf(c).toLowerCase()===name.toLowerCase();}); // tylko wpisy ręczne; nie budzimy kontaktów z importu Google
        if(same){same.active=true;return;}
        s.contacts.push({id:'manual:'+crypto.randomUUID(),first:name,last:'',email:'',position:'',role:'other',labelId:'',active:true,kind:kind});});}
    function removeEntry(id){return update(function(s){var i=s.contacts.findIndex(function(c){return c.id===id&&!c.labelId;});if(i<0)fail('CONTACT_INVALID');s.contacts.splice(i,1);});}
    function recipients(kind){var s=get(),emails=[s.profile.companyEmail];
      if(kind==='handover')[s.mail.engineerId,s.mail.managerId].forEach(function(id){var c=s.contacts.find(function(x){return x.id===id&&x.active;});if(c)emails.push(c.email);});
      return Array.from(new Set(emails.filter(Boolean)));
    }
    function exportBackup(){var s=get();delete s.legacyProfile;return {kind:'OEST_SETTINGS',version:1,owner:identity().id,exportedAt:new Date().toISOString(),data:s};}
    function checkBackup(b){
      if(!b||b.kind!=='OEST_SETTINGS'||b.version!==1)fail('BACKUP_VERSION');
      if(b.owner!==identity().id||!b.data||b.data.owner!==b.owner)fail('BACKUP_OWNER');
      var incoming=copy(b.data);incoming.calendar=Object.assign({},defaults(b.owner,{}).calendar,incoming.calendar);incoming.ai=Object.assign({},defaults(b.owner,{}).ai,incoming.ai);incoming.profile=Object.assign({privateEmail:'',language:incoming.appearance&&incoming.appearance.language==='en'?'en':'pl'},incoming.profile);validate(incoming,true);return incoming;
    }
    function previewRestore(b){var s=checkBackup(b);return {profileName:[s.profile.first,s.profile.last].filter(Boolean).join(' '),contacts:s.contacts.length,schedules:s.schedules.length,exportedAt:b.exportedAt};}
    function restore(b,confirmed){if(confirmed!==true)fail('RESTORE_CONFIRM');var incoming=checkBackup(b);return update(function(s){var legacy=s.legacyProfile;Object.assign(s,incoming);s.legacyProfile=legacy;});}
    return {get:get,update:update,addSchedule:addSchedule,scheduleOn:scheduleOn,calendarShifts:calendarShifts,setCalendarShifts:setCalendarShifts,importContacts:importContacts,people:people,addEntry:addEntry,removeEntry:removeEntry,recipients:recipients,exportBackup:exportBackup,previewRestore:previewRestore,restore:restore,
      syncLegacy:function(){bridge(get());},
      // Grzegorz 08/11/2026: język z profilu = domyślny. Przełącznik PL/EN u góry zmienia tylko bieżącą sesję; start apki wraca do profilu.
      startLanguage:function(){var s=get();if(s.appearance.language!==s.profile.language||s.appearance.density!=='comfortable'||s.appearance.reduceMotion!==false)update(function(x){x.appearance.language=x.profile.language;x.appearance.density='comfortable';x.appearance.reduceMotion=false;});},validate:validate};
  }
  return {createStore:createStore,validate:validate};
});
