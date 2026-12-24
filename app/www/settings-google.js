/* Explicit, on-demand Google operations. The sign-in session is kept in sessionStorage (oest.gsess) for this app session only; no timers, background scans or auto-send.
 * 03/11: expired token (401) or no network → after a recent tap ask „Połącz ponownie / Anuluj”, reconnect, retry once. */
(function(root,factory){
  var api=factory();if(typeof module==='object'&&module.exports)module.exports=api;
  else {
    // ostatnie dotknięcie ekranu (pamięta moduly/wyglad): okno ponownego połączenia tylko po świadomym kliknięciu, nigdy w tle
    root.OESTGoogle=api.createGoogle({recentTap:function(){var W=root.OESTWyglad;return !!W&&Date.now()-W.tap().t<120000;},fetch:root.fetch.bind(root),
    // 04/11: duży raport (np. Flushing z 13 zdjęciami ~10 MB) idzie natywnie przez /upload Gmaila (do 35 MB).
    // Zwykły fetch z WebView nie dostaje od /upload nagłówków CORS, a zwykły adres przyjmuje tylko ~5 MB → „brak odpowiedzi”.
    nativeFetch:(function(){var cap=root.Capacitor,h=cap&&cap.isNativePlatform&&cap.isNativePlatform()&&cap.Plugins&&cap.Plugins.CapacitorHttp;if(!h)return null;
      return function(url,o){return h.request({url:url,method:o.method||'GET',headers:o.headers||{},data:o.body,connectTimeout:30000,readTimeout:o.timeout||30000}).then(function(r){
        return {ok:r.status>=200&&r.status<300,status:r.status,json:function(){return Promise.resolve(typeof r.data==='string'?JSON.parse(r.data||'{}'):r.data||{});}};
      },function(e){var t=new TypeError(e&&e.message||'native http failed');throw t;});};})(),account:function(){return root.OESTKonto.get();},login:async function(scopes){
      var cap=root.Capacitor,config=root.OEST_CONFIG||{};
      if(!cap||!cap.isNativePlatform()||!cap.Plugins.SocialLogin||!config.googleWebClientId)throw Error('GOOGLE_SETUP');
      var social=cap.Plugins.SocialLogin;
      await social.initialize({google:{webClientId:config.googleWebClientId,mode:'online'}});
      // okno Google czasem nie wraca (03/11 „Łączę z Dyskiem…” bez końca): po 90 s zgłaszamy błąd zamiast wisieć
      var result=await Promise.race([social.login({provider:'google',options:{scopes:['email','profile'].concat(scopes)}}),new Promise(function(_,rej){setTimeout(function(){rej(Error('GOOGLE_LOGIN_TIMEOUT'));},90000);})]);
      var r=result.result||{};return {email:r.profile&&r.profile.email,token:r.accessToken&&r.accessToken.token};
    },silent:async function(scopes,email){ // 04/11: nowy token bez okna, gdy zgoda była już dana (GoogleTokenPlugin)
      var cap=root.Capacitor;if(!cap||!cap.isNativePlatform||!cap.isNativePlatform()||!cap.registerPlugin)return null;
      var p=root.__oestGTok||(root.__oestGTok=cap.registerPlugin('OESTGoogleToken'));
      try{var r=await Promise.race([p.token({scopes:scopes,email:email}),new Promise(function(_,rej){setTimeout(function(){rej(Error('SILENT_TIMEOUT'));},15000);})]);return r&&r.token?{email:email,token:r.token}:null;}catch(_){return null;}
    },ask:function(kind,why){ // okno „Połącz ponownie / Anuluj” (moduly/przycisk), tylko gdy Grzegorz właśnie coś kliknął
      var P=root.OESTPrzycisk;if(!P||!P.ask)return Promise.resolve(false);
      var what={drive:root.OESTT('Dysku Google','Google Drive'),gmail:root.OESTT('Gmaila','Gmail'),contacts:root.OESTT('kontaktów Google','Google Contacts')}[kind]||'Google';
      if(why==='offline')return P.ask({title:root.OESTT('Brak internetu','No internet'),text:root.OESTT('Telefon nie ma teraz połączenia z internetem. Włącz Wi‑Fi albo dane i spróbuj ponownie.','The phone has no internet connection right now. Turn on Wi‑Fi or mobile data and try again.'),ok:root.OESTT('Spróbuj ponownie','Try again')});
      return P.ask({title:root.OESTT('Połączenie wygasło','Connection expired'),text:root.OESTT('Pozwolenie dla '+what+' wygasło. Połączyć ponownie? Potem operacja dokończy się sama.','Permission for '+what+' has expired. Reconnect? The operation will then finish by itself.'),ok:root.OESTT('Połącz ponownie','Reconnect')});
    },online:function(){return root.OESTNarzedzia.online();},przeniesStare:function(dysk){return root.OESTDysk.przenies(dysk);}, // dys09: stare foldery z katalogu głównego przenoszą się raz na sesję, zanim apka zapisze cokolwiek w nowym miejscu (moduly/dysk)
    store:{ // sesja przeżywa przejście między ekranami apki (inspekcje ↔ lista), ginie po zamknięciu apki
      get:function(){try{return JSON.parse(root.sessionStorage.getItem('oest.gsess')||'{}');}catch(_){return {};}},
      set:function(v){try{root.sessionStorage.setItem('oest.gsess',JSON.stringify(v));}catch(_){}/* blad-ok: private mode storage, session stays in memory */}
    }});
    // sprawdzenia dostępu na liście kroków wysyłki (moduly/ladowanie, Grzegorz 29/11/2026): cichy token, bez okna logowania
    var Ld=root.OESTLadowanie;
    if(Ld&&Ld.sprawdzenie)[['gmail','Gmaila','Gmail','Gmaila'],['drive','Dysku Google','Google Drive','Dysku Google']].forEach(function(x){
      Ld.sprawdzenie('google:'+x[0],function(){return root.OESTT('Sprawdzam dostęp do '+x[1],'Checking access to '+x[2]);},function(){
        return root.OESTGoogle.ready(x[0]).then(function(ok){if(!ok)throw Error(root.OESTT('Brak dostępu do '+x[3]+' – połącz konto w Ustawienia → Konto i spróbuj jeszcze raz.','No access to '+x[2]+' – connect the account in Settings → Account and try again.'));});});
    });
  }
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  var N=function(){return globalThis.OESTNarzedzia||require('../../moduly/narzedzia/narzedzia.js');}; // base64, adres e-mail: moduly/narzedzia
  var BIG_MAIL=6500000,MAX_MAIL=35000000; // znaki: do BIG_MAIL sprawdzona droga JSON (raport 4 MB przeszedł 04/11), powyżej /upload natywnie; MAX_MAIL = limit Gmaila
  var SCOPES={contacts:['https://www.googleapis.com/auth/contacts.readonly'],drive:['https://www.googleapis.com/auth/drive.file'],gmail:['https://www.googleapis.com/auth/gmail.send']};
  function createGoogle(opts){
    var store=opts.store||{get:function(){return {};},set:function(){}},sessions=store.get()||{},busy=false,par=0,PAR_MAX=2;
    function accountEmail(){var a=opts.account();return a&&a.email?a.email.toLowerCase():'';}
    function connected(kind){var s=sessions[kind];return !!(s&&s.email===accountEmail()&&s.until>Date.now());}
    async function connect(kind){
      if(!SCOPES[kind]||!accountEmail())throw Error('GOOGLE_SETUP');
      var expected=accountEmail(),r=await opts.login(SCOPES[kind]);
      if(!r.email||r.email.toLowerCase()!==expected||accountEmail()!==expected)throw Error('GOOGLE_ACCOUNT_MISMATCH');
      if(!r.token)throw Error('GOOGLE_TOKEN');sessions[kind]={token:r.token,email:expected,until:Date.now()+50*60*1000};store.set(sessions);return true;
    }
    async function silent(kind){
      if(!opts.silent||!SCOPES[kind]||!accountEmail())return false;
      var expected=accountEmail(),r=await opts.silent(SCOPES[kind],expected);
      if(!r||!r.token||accountEmail()!==expected)return false;
      sessions[kind]={token:r.token,email:expected,until:Date.now()+50*60*1000};store.set(sessions);return true;
    }
    // JEDNO miejsce sprawdzania połączenia z Google (Grzegorz 04/11): lampka, Ustawienia, wysyłka raportów i zdjęć pytają tylko tutaj.
    // Ważny token → tak; inaczej cichy nowy token (bez okna). Nigdy nie pokazuje okna i nie rzuca błędu.
    async function ready(kind){
      if(connected(kind))return true;
      if(opts.online&&!opts.online())return false;
      try{return await silent(kind);}catch(_){return false;}
    }
    function disconnect(){sessions={};store.set(sessions);}
    // Przed operacją: internet i ważne pozwolenie. Brak → (po kliknięciu) okno „Połącz ponownie / Anuluj”, potem operacja idzie dalej.
    // praca w tle (automatyczna wysyłka zdjęć/raportów) oznacza się sama: wtedy nigdy nie pokazujemy okna, nawet tuż po dotknięciu ekranu
    // operacja z kliknięcia (foreground) zawsze może zapytać, nawet gdy obok trwa praca w tle
    var bg=0,fg=0;
    function background(fn){bg++;return Promise.resolve().then(fn).then(function(r){bg--;return r;},function(e){bg--;throw e;});}
    function foreground(fn){fg++;return Promise.resolve().then(fn).then(function(r){fg--;return r;},function(e){fg--;throw e;});}
    async function ensure(kind){
      var interactive=fg>0||(bg===0&&(!opts.recentTap||opts.recentTap()));
      while(opts.online&&!opts.online()){
        if(!interactive||!opts.ask||!(await opts.ask(kind,'offline')))throw Error('GOOGLE_OFFLINE');
        await new Promise(function(r){setTimeout(r,1500);}); // chwila na złapanie sieci po „Spróbuj ponownie”
      }
      if(connected(kind))return;
      if(await silent(kind))return; // pozwolenie było już dane: nowy token po cichu, bez okna (także w tle)
      if(!interactive||!opts.ask)throw Error('GOOGLE_CONNECT');
      if(sessions[kind]&&!(await opts.ask(kind,'expired')))throw Error('GOOGLE_CANCELLED'); // pierwsze połączenie w sesji: od razu okno Google
      await connect(kind);
    }
    // Jedno żądanie naraz. Wyjątek (audyt zdjęć, punkt 8, 09/11/2026): wysyłka plików na Dysk (options.parallel)
    // do PAR_MAX naraz – ale nigdy razem z innym żądaniem.
    // Grzegorz 05/12/2026 (synchronizacja w tle): zajęte = żądanie czeka na swoją kolej zamiast błędu „Trwa inna operacja Google”.
    var czekaja=[];
    function wolne(shared){return !(busy||(shared?par>=PAR_MAX:par>0));}
    async function zajmij(shared){while(!wolne(shared))await new Promise(function(r){czekaja.push(r);});if(shared)par++;else busy=true;}
    function zwolnij(shared){if(shared)par--;else busy=false;var w=czekaja;czekaja=[];w.forEach(function(r){r();});}
    async function once(kind,url,options){
      var shared=!!(options&&options.parallel);
      await zajmij(shared);
      var session=sessions[kind],controller=new AbortController(),timer=setTimeout(function(){controller.abort();},(options&&options.timeout)||30000);
      try{
        var hdrs=Object.assign({Authorization:'Bearer '+session.token},options&&options.headers),response;
        if(options&&options.native)response=await Promise.race([opts.nativeFetch(url,Object.assign({},options,{headers:hdrs})),new Promise(function(_,rej){controller.signal.addEventListener('abort',function(){var e=Error('aborted');e.name='AbortError';rej(e);});})]);
        else response=await opts.fetch(url,Object.assign({},options,{signal:controller.signal,headers:hdrs}));
        if(!response.ok){if(response.status===401){sessions[kind]=Object.assign({},sessions[kind],{until:0});store.set(sessions);}
          var why='';try{var j=await response.json();why=j&&j.error&&j.error.message?String(j.error.message).slice(0,160):'';}catch(_){}/* blad-ok: body not JSON, the HTTP status is shown instead */
          throw Error('GOOGLE_HTTP_'+response.status+(why?': '+why:''));}
        if(session.email!==accountEmail())throw Error('GOOGLE_ACCOUNT_MISMATCH');
        var result=response.status===204?{}:options&&options.binary?new Uint8Array(await response.arrayBuffer()):await response.json();
        if(session.email!==accountEmail())throw Error('GOOGLE_ACCOUNT_MISMATCH');
        return result;
      }finally{clearTimeout(timer);zwolnij(shared);}
    }
    async function request(kind,url,options){
      await ensure(kind);
      try{return await once(kind,url,options);}
      catch(e){
        // pozwolenie wygasło w trakcie (401): jedno ponowne połączenie i ta sama operacja jeszcze raz
        if(!/GOOGLE_HTTP_401/.test(e&&e.message))throw e;
        await ensure(kind);return once(kind,url,options);
      }
    }
    async function labels(){var out=[],page='';do{var r=await request('contacts','https://people.googleapis.com/v1/contactGroups?pageSize=1000'+(page?'&pageToken='+encodeURIComponent(page):''));out=out.concat((r.contactGroups||[]).filter(function(g){return g.groupType==='USER_CONTACT_GROUP';}));page=r.nextPageToken||'';}while(page);return out;}
    async function contacts(label){
      if(!/^contactGroups\/[\w-]+$/.test(label))throw Error('CONTACT_LABEL');
      var group=await request('contacts','https://people.googleapis.com/v1/'+label+'?maxMembers=1000');
      var names=group.memberResourceNames||[];if(group.memberCount>names.length)throw Error('CONTACT_LABEL_TOO_LARGE');
      var out=[];
      for(var i=0;i<names.length;i+=100){
        var params=new URLSearchParams({personFields:'names,emailAddresses,organizations'});names.slice(i,i+100).forEach(function(n){params.append('resourceNames',n);});
        var r=await request('contacts','https://people.googleapis.com/v1/people:batchGet?'+params);
        (r.responses||[]).forEach(function(x){if(x.status&&x.status.code)throw Error('CONTACT_PARTIAL');var p=x.person;if(!p||!p.resourceName)throw Error('CONTACT_PARTIAL');
          var n=(p.names||[])[0]||{},e=(p.emailAddresses||[]).find(function(e){return e.metadata&&e.metadata.primary;})||(p.emailAddresses||[])[0]||{};
          out.push({id:p.resourceName,first:n.givenName||n.displayName||'',last:n.familyName||'',email:e.value||'',position:((p.organizations||[])[0]||{}).title||''});
        });
      }return out;
    }
    async function folders(){var out=[],page='';do{var p=new URLSearchParams({q:"mimeType='application/vnd.google-apps.folder' and trashed=false",fields:'files(id,name),nextPageToken',pageSize:'100'});if(page)p.set('pageToken',page);var r=await request('drive','https://www.googleapis.com/drive/v3/files?'+p);out=out.concat(r.files||[]);page=r.nextPageToken||'';}while(page);return out;}
    async function folder(id){if(!/^[\w-]+$/.test(id))throw Error('FOLDER_ID');var r=await request('drive','https://www.googleapis.com/drive/v3/files/'+id+'?fields=id,name,mimeType,trashed,capabilities(canAddChildren)');if(r.mimeType!=='application/vnd.google-apps.folder'||!r.capabilities||!r.capabilities.canAddChildren)throw Error('FOLDER_WRITE');return r;}
    async function backup(folderId,backup){
      await folder(folderId);
      var boundary='oest_'+Date.now(),meta={name:'OEST-settings-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',parents:[folderId]};
      var body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n'+JSON.stringify(backup)+'\r\n--'+boundary+'--';
      return request('drive','https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,md5Checksum,size',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:body});
    }
    /* Moduł zdjęć: foldery i pliki tworzone przez apkę (zakres drive.file widzi tylko je). */
    async function zalozFolder(name,parentId){
      if(!name||name.length>150)throw Error('FOLDER_NAME');if(parentId&&!/^[\w-]+$/.test(parentId))throw Error('FOLDER_ID');
      var q="mimeType='application/vnd.google-apps.folder' and trashed=false and name='"+name.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"' and '"+(parentId||'root')+"' in parents";
      var r=await request('drive','https://www.googleapis.com/drive/v3/files?'+new URLSearchParams({q:q,fields:'files(id,name)',orderBy:'createdTime',pageSize:'1'}));
      if(r.files&&r.files[0])return r.files[0];
      return request('drive','https://www.googleapis.com/drive/v3/files?fields=id,name',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name,mimeType:'application/vnd.google-apps.folder',parents:[parentId||'root']})});
    }
    // Stare foldery z katalogu głównego (moduly/dysk) przenoszą się raz na konto i sesję apki, zanim cokolwiek zapisze w nowym
    // miejscu: jeden Promise wspólny dla wszystkich wywołań, błąd go kasuje – wywołanie widzi błąd, następne przenosi resztę.
    // Dysk dostaje zalozFolder, bo publiczne ensureFolder czekałoby na własne przeniesienie.
    var przeniesienia={};
    function przeniesRaz(){
      var email=accountEmail();
      if(!przeniesienia[email])przeniesienia[email]=Promise.resolve(opts.przeniesStare({listFiles:listFiles,ensureFolder:zalozFolder,przesun:przesun,doKosza:doKosza})).catch(function(e){delete przeniesienia[email];throw e;});
      return przeniesienia[email];
    }
    async function ensureFolder(name,parentId){
      if(!parentId&&opts.przeniesStare)await przeniesRaz();
      return zalozFolder(name,parentId);
    }
    /* props (opcjonalnie): appProperties pliku, np. { oestPhoto: id zdjęcia } – po przerwanej wysyłce findFile znajduje ten sam plik */
    function cleanProps(props){var out=null;Object.keys(props||{}).forEach(function(k){var v=String(props[k]);if(!/^[\w-]{1,60}$/.test(k)||!/^[\w-]{1,100}$/.test(v))throw Error('FILE_PROPS');(out=out||{})[k]=v;});return out;}
    async function uploadFile(parentId,name,blob,props){
      if(!/^[\w-]+$/.test(parentId||''))throw Error('FOLDER_ID');
      var ap=cleanProps(props),m={name:name,parents:[parentId]};if(ap)m.appProperties=ap;
      var boundary='oest_'+Date.now(),meta=JSON.stringify(m);
      var body=new Blob(['--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+boundary+'\r\nContent-Type: '+(blob.type||'image/jpeg')+'\r\n\r\n',blob,'\r\n--'+boundary+'--']);
      return request('drive','https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,md5Checksum,size',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:body,parallel:true});
    }
    /* Moduł raportów: ten sam raport = ten sam plik (Grzegorz 08/11/2026: na Dysku tylko ostatnia wersja). */
    /* props (opcjonalnie): szukanie po appProperties; nazwa może być pusta; pusty parentId z props szuka we wszystkich plikach, które widzi apka */
    async function findFile(parentId,name,props){
      var ap=cleanProps(props),szukajWszystkie=!parentId&&!!ap;
      if(!szukajWszystkie&&!/^[\w-]+$/.test(parentId||''))throw Error('FOLDER_ID');if(ap?name&&name.length>255:!name||name.length>200)throw Error('FILE_NAME');
      var q="mimeType!='application/vnd.google-apps.folder' and trashed=false"+(szukajWszystkie?"":" and '"+parentId+"' in parents");
      if(name)q+=" and name='"+name.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
      if(ap)Object.keys(ap).forEach(function(k){q+=" and appProperties has { key='"+k+"' and value='"+ap[k]+"' }";});
      var r=await request('drive','https://www.googleapis.com/drive/v3/files?'+new URLSearchParams({q:q,fields:'files(id,name)',pageSize:'1'}));
      return r.files&&r.files[0]||null;
    }
    /* name (opcjonalnie): nowa nazwa pliku razem z treścią (np. Reactive wysłany ponownie z nową datą) */
    async function updateFile(id,blob,name){
      if(!/^[\w-]+$/.test(id||''))throw Error('FILE_ID');
      if(!name)return request('drive','https://www.googleapis.com/upload/drive/v3/files/'+id+'?uploadType=media&fields=id,name,modifiedTime,md5Checksum,size',{method:'PATCH',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});
      var boundary='oest_'+Date.now(),body=new Blob(['--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name:name})+'\r\n--'+boundary+'\r\nContent-Type: '+(blob.type||'application/octet-stream')+'\r\n\r\n',blob,'\r\n--'+boundary+'--']);
      return request('drive','https://www.googleapis.com/upload/drive/v3/files/'+id+'?uploadType=multipart&fields=id,name,modifiedTime,md5Checksum,size',{method:'PATCH',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:body});
    }
    /* czas zmiany i suma kontrolna plików: synchronizacja (moduly/synchronizacja) pobiera plik magazynu tylko, gdy się zmienił */
    async function listFiles(parentId){
      if(!/^[\w-]+$/.test(parentId||''))throw Error('FOLDER_ID');
      var out=[],page='';
      do{var p=new URLSearchParams({q:"trashed=false and '"+parentId+"' in parents",fields:'files(id,name,mimeType,modifiedTime,md5Checksum,size,parents),nextPageToken',pageSize:'100'});if(page)p.set('pageToken',page);
        var r=await request('drive','https://www.googleapis.com/drive/v3/files?'+p);out=out.concat(r.files||[]);page=r.nextPageToken||'';
      }while(page);return out;
    }
    function downloadFile(id){if(!/^[\w-]+$/.test(id||''))throw Error('FILE_ID');return request('drive','https://www.googleapis.com/drive/v3/files/'+id+'?alt=media',{binary:true});}
    async function removeFile(id){if(!/^[\w-]+$/.test(id||''))throw Error('FILE_ID');return request('drive','https://www.googleapis.com/drive/v3/files/'+id,{method:'DELETE'});}
    async function przesun(id,fromId,toId,newName){
      if(!/^[\w-]+$/.test(id||'')||!/^[\w-]+$/.test(fromId||'')||!/^[\w-]+$/.test(toId||''))throw Error('FILE_ID');
      var p=new URLSearchParams({addParents:toId,removeParents:fromId,fields:'id,name,parents'});
      return request('drive','https://www.googleapis.com/drive/v3/files/'+id+'?'+p,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(newName?{name:newName}:{})});
    }
    async function doKosza(id){return request('drive','https://www.googleapis.com/drive/v3/files/'+id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});}
    async function testMail(address){
      if(!N().email(address))throw Error('EMAIL_INVALID'); // adres: moduly/narzedzia
      var mime='To: '+address+'\r\nSubject: OEST TEST - connection check\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nTEST ONLY. OEST email connection check. This is not an inspection report.';
      var raw=N().b64url(new TextEncoder().encode(mime)); // base64url: moduly/narzedzia
      try{return await request('gmail','https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({raw:raw})});}
      catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw Error('EMAIL_RESULT_UNCERTAIN');throw e;}
    }
    /* Raport z załącznikami prosto z Gmaila (zakres gmail.send). files: [{name, mime, bytes: Uint8Array}] */
    function b64(bytes){return N().bytesToB64(bytes);} // moduly/narzedzia
    function wrap76(t){return t.replace(/.{1,76}/g,'$&\r\n');}
    function hdr(t){return /^[\x20-\x7e]*$/.test(t)?t:'=?UTF-8?B?'+b64(new TextEncoder().encode(t))+'?=';}
    function buildMime(m){
      var to=(Array.isArray(m.to)?m.to:[m.to]).filter(Boolean); // kilku adresatów (Ja / Inżynier / Manager, 04/11)
      if(!to.length||to.some(function(a){return !N().email(a);}))throw Error('EMAIL_INVALID');
      var subject=String(m.subject||'').replace(/[\r\n]+/g,' '),boundary='oest_'+crypto.randomUUID().replace(/-/g,'');
      var out='To: '+to.join(', ')+'\r\nSubject: '+hdr(subject)+'\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="'+boundary+'"\r\n\r\n';
      out+='--'+boundary+'\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+wrap76(b64(new TextEncoder().encode(m.body||'')));
      (m.files||[]).forEach(function(f){var n=String(f.name).replace(/["\r\n\\]/g,'_');
        out+='--'+boundary+'\r\nContent-Type: '+(f.mime||'application/octet-stream')+'; name="'+n+'"\r\nContent-Disposition: attachment; filename="'+n+'"\r\nContent-Transfer-Encoding: base64\r\n\r\n'+wrap76(b64(f.bytes));});
      return out+'--'+boundary+'--\r\n';
    }
    async function sendMail(m){
      var mime=buildMime(m);
      // zwykły adres (JSON), nie /upload: przy błędzie /upload nie daje nagłówków CORS i WebView widzi tylko „brak odpowiedzi”
      var bytes=new TextEncoder().encode(mime),raw=N().b64url(bytes);
      var wait=Math.min(600000,30000+Math.ceil(raw.length/20000)*1000); // duży raport na słabym zasięgu: ok. 1 s na 20 KB
      // zwykły adres przyjmuje ok. 5 MB; większy raport natywnie przez /upload (do 35 MB), bo tam WebView nie widzi odpowiedzi
      if(raw.length>BIG_MAIL&&opts.nativeFetch){if(mime.length>MAX_MAIL)throw Error('GOOGLE_HTTP_413');
        try{return await request('gmail','https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send?uploadType=media',{method:'POST',headers:{'Content-Type':'message/rfc822'},body:mime,timeout:wait,native:true});}
        catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw Error('EMAIL_RESULT_UNCERTAIN');throw e;}}
      try{return await request('gmail','https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({raw:raw}),timeout:wait});}
      catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw Error('EMAIL_RESULT_UNCERTAIN');throw e;}
    }
    return {background:background,foreground:foreground,connect:connect,connected:connected,ready:ready,disconnect:disconnect,labels:labels,contacts:contacts,folders:folders,folder:folder,ensureFolder:ensureFolder,uploadFile:uploadFile,removeFile:removeFile,findFile:findFile,updateFile:updateFile,listFiles:listFiles,przesun:przesun,doKosza:doKosza,downloadFile:downloadFile,backup:backup,testMail:testMail,sendMail:sendMail,buildMime:buildMime};
  }
  return {createGoogle:createGoogle};
});
