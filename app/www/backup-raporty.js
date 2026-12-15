/* Backup → „Odtwórz raporty” (Grzegorz 15/12/2026): świat apki (Dysk, Word-zip, poczta, telefon) dla przebiegu
 * z moduly/raporty/odtworz.js. Osobny plik za moduly/word/word.js, bo zip robi tylko moduł Word (OESTWord.paczka).
 * Ekran: moduly/szkielet/src/ekrany/BackupRaporty.vue → OESTBackupRaporty.uruchom(opcje). */
(function(w){'use strict';
  var G=w.OESTGoogle;
  function uruchom(opcje){var drive={ensureFolder:function(name,parent){return G.ensureFolder(name,parent);},list:function(parent){return G.listFiles(parent);},download:function(id){return G.downloadFile(id);}};
    return w.OESTOdtworz.uruchom(opcje,{google:function(){return G.ready('drive');},
      listaDysku:function(){return w.OESTRaporty.listaDysku(drive);},pobierz:function(id){return drive.download(id);},
      zip:function(pliki){return w.OESTWord.paczka(pliki);},
      wyslij:function(o){var name=o.files[0].name;return w.OESTSender.enqueue({type:'backup',code:name,name:name,subject:name,body:name,files:o.files,toList:o.toList,noArchive:true});},
      adresy:function(){var a=w.OESTSender.recipients({sp:true,sm:true});return {me:a.me,priv:a.priv};},
      naTelefon:async function(name,dane){await w.Capacitor.registerPlugin('ReportShare').save({name:name,data:w.OESTNarzedzia.bytesToB64(dane)});},
      kroki:function(tytul){return w.OESTCzesci.kroki(tytul);}});}
  w.OESTBackupRaporty={uruchom:uruchom};
})(window);
