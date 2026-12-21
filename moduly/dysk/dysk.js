// Moduł dysku (moduly/dysk) – jedno miejsce na ścieżki folderów OEST na Dysku Google (zadanie dys01, 20/12/2026):
// wszystko pod „Smart Managed Solutions/OEST App" z podfolderami Inspekcje, Reactive, Zdjęcia, Backup.
//
//   OESTDysk.sciezka(klucz)        → nowa tablica nazw (apka, inspekcje, reactive, zdjecia, backup; inny klucz = błąd FOLDER_NAME)
//   OESTDysk.folder(dysk, klucz)   → Promise<id> folderu; brakujące nazwy tworzy po kolei
//   OESTDysk.raport(sciezka)       → ścieżka raportu wewnątrz „OEST App": Reactive bez zmian, reszta z „Inspekcje"
//   OESTDysk.folderKopii(dysk, id) → Promise<{ id, name }>: wybrany folder, a bez id / w koszu / 404 → folder „Backup"
//   OESTDysk.przenies(dysk)        → przenosi stare foldery z katalogu głównego pod „OEST App"; ponowne uruchomienie nic nie robi
// dysk to wtyczka Dysku: listFiles(parentId), ensureFolder(name, parentId), folder(id), przesun(id, fromId, toId, newName), doKosza(id).
// Stare nazwy folderów mieszkają tylko w liście STARE; przeniesienie nigdy nie kopiuje, nie wysyła ani nie kasuje plików.
// Kolejka folderów: równoległe wywołania OESTDysk.folder czekają na siebie w jednej kolejce – dwa żądania naraz nie założą dwóch „Smart Managed Solutions".
(function (w) {
  "use strict";
  var Narzedzia = typeof require === "function" ? require("../narzedzia/narzedzia.js") : w.OESTNarzedzia;
  var FOLDER = "application/vnd.google-apps.folder";
  var KONIEC = { apka: "", inspekcje: "Inspekcje", reactive: "Reactive", zdjecia: "Zdjęcia", backup: "Backup" }; // i18n-ok: nazwa folderu na Dysku
  var STARE = [
    { nazwa: "OEST Raporty", klucz: "inspekcje", reactive: true }, // i18n-ok: nazwa folderu na Dysku
    { nazwa: "OEST Zdjęcia", klucz: "zdjecia" }, // i18n-ok: nazwa folderu na Dysku
    { nazwa: "OEST – dane", klucz: "backup" }, // i18n-ok: nazwa folderu na Dysku
    { nazwa: "OEST Backup", klucz: "backup" }
  ];
  function sciezka(klucz) {
    if (!Object.prototype.hasOwnProperty.call(KONIEC, klucz)) throw Error("FOLDER_NAME");
    var s = ["Smart Managed Solutions", "OEST App"];
    if (KONIEC[klucz]) s.push(KONIEC[klucz]);
    return s;
  }
  function folderTeraz(dysk, klucz) {
    var czesci = sciezka(klucz);
    var nazwaKorzenia = czesci[0];
    return Promise.resolve(dysk.ensureFolder(nazwaKorzenia, "")).then(function (korzen) {
      return Narzedzia.folderyDysku(dysk, { id: function () { return Promise.resolve(korzen.id); }, zapomnij: function () {} })(czesci.slice(1));
    });
  }
  // Jedna kolejka: żądania folderów czekają na siebie po kolei (błąd żądania nie zostaje w kolejce, żeby nie blokować następnych);
  // przeniesienie starych folderów woła folderTeraz wprost – publiczne folder czekałoby na własne żądanie i apka wisiałaby.
  var kolejka = Promise.resolve();
  function folder(dysk, klucz) {
    var zadanie = kolejka.then(function () { return folderTeraz(dysk, klucz); });
    kolejka = zadanie.catch(function () {}); // blad-ok: błąd wraca do wywołującego ze swojego zadania, kolejka idzie dalej
    return zadanie;
  }
  function raport(sciezkaRaportu) {
    if (sciezkaRaportu[0] === "Reactive") return sciezkaRaportu;
    return ["Inspekcje"].concat(sciezkaRaportu); // i18n-ok: nazwa folderu na Dysku
  }
  function kopia(dysk) {
    return folder(dysk, "backup").then(function (id) { return { id: id, name: "Backup" }; });
  }
  function folderKopii(dysk, id) {
    if (!id) return kopia(dysk);
    return dysk.folder(id).then(function (f) {
      return f && f.trashed !== true ? { id: f.id, name: f.name } : kopia(dysk);
    }).catch(function (e) {
      if (/404/.test(String(e && e.message))) return kopia(dysk);
      throw e;
    });
  }
  function jestFolder(p) { return p.mimeType === FOLDER; }
  function wpisDla(nazwa) {
    for (var i = 0; i < STARE.length; i++) if (STARE[i].nazwa === nazwa) return STARE[i];
    return null;
  }
  function zIdrosla(x, rodzicZListowania) { return x.parents && x.parents.length ? x.parents[0] : rodzicZListowania; }
  // Kładzie element x w rodzicu rodzicId pod nazwą nazwa: bez kolizji jedno przesun (caly folder zostaje ze swoim id),
  // przy kolizji dzieci idą pojedynczo, a foldery o tej samej nazwie scalają się na jeden poziom niżej. Zwraca true przy scalaniu.
  function wstaw(dysk, x, rodzicId, nazwa, rodzicZListowania) {
    return Promise.resolve(dysk.listFiles(rodzicId)).then(function (dzieci) {
      var kolizja = null;
      dzieci.forEach(function (c) { if (jestFolder(c) && c.name === nazwa) kolizja = c; });
      if (!kolizja) return Promise.resolve(dysk.przesun(x.id, zIdrosla(x, rodzicZListowania), rodzicId, nazwa)).then(function () { return false; });
      return Promise.resolve(dysk.listFiles(x.id)).then(function (dzieciX) {
        var p = Promise.resolve();
        dzieciX.forEach(function (c) {
          p = p.then(function () {
            if (jestFolder(c)) return wstaw(dysk, c, kolizja.id, c.name, x.id).then(function () {});
            return Promise.resolve(dysk.przesun(c.id, zIdrosla(c, x.id), kolizja.id, c.name)).then(function () {});
          });
        });
        return p.then(function () { return true; });
      });
    });
  }
  function idReactive(dysk, apka) {
    return Promise.resolve(dysk.listFiles(apka)).then(function (dzieci) {
      var f = null;
      dzieci.forEach(function (c) { if (jestFolder(c) && c.name === "Reactive") f = c; });
      return f ? f.id : dysk.ensureFolder("Reactive", apka).then(function (r) { return r.id; });
    });
  }
  // Stare dzieci raportów idą do docelowego „Reactive": folder Reactive (razem) i pliki zaczynające się od „BOT STOP ".
  function reactiveZRaportow(dysk, raporty, apka) {
    return Promise.resolve(dysk.listFiles(raporty.id)).then(function (dzieci) {
      var reactive = null, boty = [];
      dzieci.forEach(function (c) {
        if (jestFolder(c) && c.name === "Reactive") reactive = c;
        if (!jestFolder(c) && c.name.indexOf("BOT STOP ") === 0) boty.push(c);
      });
      if (!reactive && !boty.length) return;
      var p = reactive ? wstaw(dysk, reactive, apka, "Reactive", raporty.id) : Promise.resolve();
      if (!boty.length) return p;
      return p.then(function () {
        return idReactive(dysk, apka).then(function (cel) {
          boty.forEach(function (f) { p = p.then(function () { return dysk.przesun(f.id, zIdrosla(f, raporty.id), cel, f.name); }); });
          return p;
        });
      });
    });
  }
  function przeniesStary(dysk, stary, apka) {
    var wpis = wpisDla(stary.name);
    var p = wpis.reactive ? reactiveZRaportow(dysk, stary, apka) : Promise.resolve();
    return p.then(function () {
      return wstaw(dysk, stary, apka, sciezka(wpis.klucz)[2], "root");
    }).then(function (scalono) {
      if (!scalono) return;
      return Promise.resolve(dysk.listFiles(stary.id)).then(function (pozostalo) {
        if (!pozostalo.length) return dysk.doKosza(stary.id);
      });
    });
  }
  function przenies(dysk) {
    return Promise.resolve(dysk.listFiles("root")).then(function (zawartosc) {
      var stare = (zawartosc || []).filter(function (p) { return jestFolder(p) && wpisDla(p.name); });
      if (!stare.length) return;
      return Promise.resolve(folderTeraz(dysk, "apka")).then(function (apka) {
        var p = Promise.resolve();
        stare.forEach(function (stary) { p = p.then(function () { return przeniesStary(dysk, stary, apka); }); });
        return p;
      });
    });
  }
  w.OESTDysk = { sciezka: sciezka, folder: folder, raport: raport, folderKopii: folderKopii, przenies: przenies };
  if (typeof module === "object" && module.exports) module.exports = w.OESTDysk;
})(typeof window !== "undefined" ? window : globalThis);