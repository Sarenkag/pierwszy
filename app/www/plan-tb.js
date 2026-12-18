/* Plan Tower B (Grzegorz 07/12/2026): interaktywny plan Lower Ground / Upper Ground w dziale „Power trace” (podkafelek „Plan Tower B”).
   Źródło danych: zatwierdzona strona podglądu (plan schematyczny narysowany ze zdjęć planów ze ściany, wersja 11).
   Moduł ekranu: dane, reguły i stan planu; ekran Vue (moduly/szkielet/src/ekrany/PlanTB.vue) tylko je pokazuje.
     OESTPlanTB.dane()                    → { opis, pietra, pietro, zaznacz, podpowiedz, blad, obraz, karta, legenda, uwaga }
     OESTPlanTB.akcja('pietro', id | 'zaznacz' | 'wroc')
     OESTPlanTB.wejdz()                   wejście na ekran: bez trybu „Zaznacz”
     OESTPlanTB.szerokosc(px)             szerokość obrazka planu na ekranie (proporcje widoku)
     OESTPlanTB.przesun(dx, dy)           przesunięcie widoku o ułamek szerokości / wysokości obrazka (palec)
     OESTPlanTB.powieksz(k, fx, fy)       powiększenie k razy wokół punktu (fx, fy) – ułamki obrazka (dwa palce, kółko myszy)
     OESTPlanTB.stuk(fx, fy, tol)         stuknięcie: karta pomieszczenia / kropki; w trybu „Zaznacz” → { miejsce } nowej kropki (okienko na ekranie)
     OESTPlanTB.dodaj({ typ, nazwa }), anuluj(), usun(id)
   Zdarzenie 'oest:plan-tb' = dane się zmieniły. Plan jest obrazkiem SVG (bez własnych elementów w ekranie, reguła IONIC).
   Kropki (gaśnice, urządzenia): { x, y, room, pietro, typ, nazwa, kiedy } w kluczu oest.plan-tb.punkty, synchronizacja
   telefon ↔ tablet przez Dysk (moduly/synchronizacja, magazyn „plan-tb”, rekord = jedna kropka po id).
   Pomieszczenia z polem app to plant roomy z listy OEST_PPM.forms.plantRooms (app/www/ppm.js) – nazwa z tej listy, po id. */
(function (w) {
  'use strict';
  var KLUCZ = 'oest.plan-tb.punkty', MAGAZYN = 'plan-tb', ZDARZENIE = 'oest:plan-tb';
  var L = function (p) { return Array.isArray(p) ? w.OESTT(p[0], p[1]) : p || ''; };

  // ---------- rysunek (współrzędne jak na stronie podglądu) ----------
  var sl = function (y) { return 50 + (y - 378) * 0.468; };
  var R = function (x, y, sz, wys) { return [[x, y], [x + sz, y], [x + sz, y + wys], [x, y + wys]]; };
  var UG = [
    { id: 'mech', code: 'TB-C-UG-14', draw: 'Mechanical Plant', app: 'mechanical', kind: 'app', pts: [[50, 378], [490, 378], [490, 650], [sl(650), 650]], lx: 300, ly: 500 },
    { id: 'prim', code: 'TB-C-UG-15', draw: 'Primary LV Switch Room', app: 'primary_switch', kind: 'app', pts: [[sl(650), 650], [520, 650], [520, 720], [sl(720), 720]], lx: 370, ly: 688 },
    { id: 'sec', code: 'TB-C-UG-16', draw: 'Secondary LV Switch Room', app: 'secondary_switch', kind: 'app', pts: [[sl(720), 720], [520, 720], [520, 790], [sl(790), 790]], lx: 385, ly: 758 },
    { id: 'comms', code: 'TB-C-UG-17', draw: 'Comms Room', app: 'comms', kind: 'app', pts: [[sl(790), 790], [520, 790], [520, 875], [sl(875), 875]], lx: 400, ly: 836 },
    { id: 'cycle', code: 'TB-C-UG-13', draw: 'Cycle Store', pts: R(490, 378, 120, 312), lx: 550, ly: 540 },
    { id: 'stair2', code: 'TB-C-UG-06', draw: 'Stair 02', pts: R(520, 690, 85, 185), lx: 562, ly: 785 },
    { id: 'refuse', code: 'PA-C-01-11', draw: 'Refuse Store', pts: [[655, 378], [822, 378], [822, 530], [1020, 530], [1020, 610], [740, 610], [740, 870], [655, 870]], lx: 735, ly: 500 },
    { id: 'chem21', code: 'TB-C-UG-21', draw: 'Chem. UG-21', pts: R(822, 378, 48, 72), lx: 846, ly: 418, small: 1 },
    { id: 'chem20', code: 'TB-C-UG-20', draw: 'Chem. UG-20', pts: R(870, 378, 50, 72), lx: 895, ly: 418, small: 1 },
    { id: 'jac', code: 'TB-C-UG-03', draw: 'Jacuzzi Plant Room', app: 'spa_filtration', kind: 'app', pts: [[822, 450], [920, 450], [920, 378], [1020, 378], [1020, 530], [822, 530]], lx: 950, ly: 492 },
    { id: 'l2', code: 'TB-C-ZZ-L2', draw: 'Lift 02 (FF)', cls: 'lift', pts: R(1025, 385, 80, 75), lx: 1065, ly: 428 },
    { id: 'l1', code: 'TB-C-ZZ-L1', draw: 'Lift 01', cls: 'lift', pts: R(1025, 460, 80, 72), lx: 1065, ly: 500 },
    { id: 'llob', code: 'TB-C-UG-01', draw: 'Lift Lobby', pts: R(1110, 385, 55, 220), lx: 1137, ly: 495, vert: 1 },
    { id: 'rlob', code: 'TB-C-UG-02', draw: 'Refuse Lobby', pts: R(975, 538, 108, 70), lx: 1029, ly: 578 },
    { id: 'llv', code: 'TB-C-UG-19', draw: 'Landlord LV', pts: R(1083, 538, 25, 70), lx: 1096, ly: 574, vert: 1, small: 1 },
    { id: 'corr', code: 'TB-C-UG-04', draw: 'Corridor', pts: R(1020, 608, 165, 38), lx: 1102, ly: 631 },
    { id: 'stair1', code: 'TB-C-UG-05', draw: 'Stair 01', pts: R(1170, 385, 95, 185), lx: 1217, ly: 480 },
    { id: 'rlv', code: 'TB-C-UG-18', draw: 'Residential LV', pts: R(1170, 570, 80, 35), lx: 1210, ly: 592, small: 1 },
    { id: 'gent', code: 'TB-C-UG-11', draw: 'Gym Entrance', pts: R(1265, 385, 75, 265), lx: 1302, ly: 520, vert: 1 },
    { id: 'void', code: '', draw: 'VOID', cls: 'void', pts: R(1340, 385, 160, 315), lx: 1420, ly: 545 },
    { id: 'glob', code: 'TB-C-UG-09', draw: 'Gym Lobby', pts: R(1185, 605, 80, 45), lx: 1225, ly: 631 },
    { id: 'feat', code: '', draw: 'Feature Staircase', pts: R(1240, 650, 100, 50), lx: 1290, ly: 679, small: 1 },
    { id: 'fw', code: 'TB-C-UG-08', draw: 'Free Weights Area', pts: [[740, 610], [1020, 610], [1020, 646], [1185, 646], [1185, 870], [740, 870]], lx: 960, ly: 760 },
    { id: 'gym', code: 'TB-C-UG-07', draw: 'Gym', pts: [[1185, 650], [1240, 650], [1240, 700], [1340, 700], [1340, 870], [1185, 870]], lx: 1262, ly: 790 },
    { id: 'spin', code: 'TB-C-UG-12', draw: 'Spin Studio', pts: R(1340, 700, 160, 170), lx: 1420, ly: 790 },
    { id: 'u449', code: '', draw: '', pts: [[610, 378], [655, 378], [655, 875], [605, 875], [605, 690], [610, 690]] },
    { id: 'u444', code: '', draw: 'N-AMTB', pts: R(905, 765, 270, 34), lx: 1040, ly: 786, small: 1 }
  ];
  var UGD = [
    { x: sl(605), y: 605, t: '6 · TB-ED-UG-008' }, { x: sl(685), y: 685, t: '5 · TB-ED-UG-007' }, { x: sl(755), y: 755, t: '006 · TB-ED-UG-006' },
    { x: 640, y: 875, t: '3 · TB-ED-UG-003', b: 1 }, { x: 765, y: 875, t: '1 · TB-ED-UG-001', b: 1 }
  ];
  var LG = [
    { id: 'l304', code: '', draw: '', pts: R(770, 500, 80, 190) },
    { id: 'l288', code: '', draw: '', pts: R(850, 500, 55, 190) },
    { id: 'l334', code: '', draw: '', pts: R(905, 590, 135, 80) },
    { id: 'l434', code: '', draw: '', pts: R(905, 670, 135, 55) },
    { id: 'l454', code: '', draw: '', pts: R(770, 690, 135, 55) },
    { id: 'l503', code: '', draw: '', pts: R(770, 745, 135, 105) },
    { id: 'l497', code: '', draw: '', pts: R(905, 725, 135, 125) },
    { id: 'l249', code: '', draw: '', pts: R(1040, 490, 65, 70) },
    { id: 'l337', code: '', draw: '', pts: R(1040, 560, 90, 145) },
    { id: 'l292', code: '', draw: '', pts: R(1130, 560, 135, 40) },
    { id: 'l345', code: '', draw: '', pts: R(1130, 600, 135, 105) },
    { id: 'l581', code: '', draw: '', pts: R(1040, 795, 60, 45) },
    { id: 'l580', code: '', draw: '', pts: R(1100, 795, 240, 45) },
    { id: 'l344', code: '', draw: '', pts: R(1265, 560, 105, 50) },
    { id: 'l41', code: '', draw: '', pts: R(1370, 320, 145, 145) },
    { id: 'l65', code: '', draw: '', pts: R(1515, 320, 35, 145) },
    { id: 'l189', code: '', draw: '', pts: R(1370, 465, 145, 115) },
    { id: 'l190', code: '', draw: '', pts: R(1515, 465, 35, 60) },
    { id: 'l262', code: '', draw: '', pts: R(1515, 525, 35, 55) },
    { id: 'l362', code: '', draw: '', pts: R(1515, 580, 35, 135) },
    { id: 'l485', code: '', draw: '', pts: R(1345, 715, 170, 125) },
    { id: 'l486', code: '', draw: '', pts: R(1515, 715, 35, 125) },
    { id: 'l479', code: '', draw: '', pts: [[1040, 705], [1265, 705], [1265, 680], [1340, 680], [1340, 795], [1040, 795]] },
    { id: 'l338', code: '', draw: '', pts: [[1370, 580], [1515, 580], [1515, 715], [1345, 715], [1345, 680], [1370, 680]] },
    { id: 'lgwing', code: '', draw: ['(bez nazwy na rysunku)', '(no name on the drawing)'], cls: 'zone', pts: [[30, 355], [770, 355], [770, 862], [285, 872]], lx: 400, ly: 540 },
    { id: 'lgstair2', code: 'TB-C-LG-06', draw: 'Stair 02', pts: R(515, 665, 85, 190), lx: 557, ly: 760 },
    { id: 'lgjac', code: 'TB-C-LG-28', draw: 'Jacuzzi / Roman Bath', pts: R(815, 330, 205, 170), lx: 870, ly: 352, small: 1, feat: [{ sq: [915, 350, 90, 90], t: 'Jacuzzi' }, { c: [855, 440, 22], t: 'Plunge' }] },
    { id: 'lgpump', code: '', short: 'Spa pump', draw: ['(bez nazwy; za drzwiami TB-ID-LG-28)', '(no name; behind door TB-ID-LG-28)'], app: 'spa_pump', kind: 'app', pts: R(905, 500, 115, 38), lx: 962, ly: 523 },
    { id: 'lgsauna', code: '', draw: ['Sauna (sucha)', 'Sauna (dry)'], pts: R(772, 345, 42, 78), lx: 793, ly: 384, vert: 1, small: 1 },
    { id: 'lgsteam', code: '', draw: 'Steam Room', pts: R(772, 423, 42, 77), lx: 793, ly: 462, vert: 1, small: 1 },
    { id: 'lgprz26', code: '', draw: ['Przebieralnia (drzwi TB-ID-LG-26)', 'Changing room (door TB-ID-LG-26)'], short: ['Przebieralnia', 'Changing room'], pts: R(905, 538, 57, 52), lx: 933, ly: 567, small: 1 },
    { id: 'lgprz25', code: '', draw: ['Przebieralnia (drzwi TB-ID-LG-25)', 'Changing room (door TB-ID-LG-25)'], short: ['Przebieralnia', 'Changing room'], pts: R(962, 538, 58, 52), lx: 991, ly: 567, small: 1 },
    { id: 'lgff', code: '', draw: 'Lift FF', cls: 'lift', pts: R(1025, 330, 75, 80), lx: 1062, ly: 374 },
    { id: 'lgevac', code: '', draw: 'Lift FF / EVAC', cls: 'lift', pts: R(1025, 410, 75, 80), lx: 1062, ly: 454, small: 1 },
    { id: 'lgsh', code: '', draw: '', pts: R(1105, 330, 60, 230) },
    { id: 'lgstair', code: '', draw: ['Klatka schodowa', 'Staircase'], pts: R(1170, 320, 90, 210), lx: 1215, ly: 430, vert: 1 },
    { id: 'office', code: '', name: 'Tower B Office / Maintenance Room', short: ['Biuro', 'Office'], draw: ['(bez nazwy na rysunku)', '(no name on the drawing)'], kind: 'office', pts: R(1265, 320, 105, 90), lx: 1317, ly: 370 },
    { id: 'lgr1', code: '', draw: ['(bez nazwy; drzwi TB-ID-LG-21)', '(no name; door TB-ID-LG-21)'], pts: R(1265, 410, 105, 150), lx: 1317, ly: 488, small: 1 },
    { id: 'lgfeat', code: '', draw: 'Feature Staircase', pts: R(1265, 610, 95, 65), lx: 1312, ly: 645, small: 1 },
    { id: 'lgdiesel', code: 'TB-C-LG-26', draw: 'Diesel Pump Plant Room', app: 'sprinkler', kind: 'app', pts: R(525, 872, 285, 190), lx: 667, ly: 968 },
    { id: 'lgwf', code: 'TB-C-LG-25', draw: 'Water Feature Plant Room', pts: R(815, 945, 120, 105), lx: 875, ly: 998, small: 1 }
  ];
  var LGD = [
    { x: 960, y: 328, t: ['4 · TB-ED-LG-004 (Twój dopisek)', '4 · TB-ED-LG-004 (your note)'], top: 1 }, { x: 1553, y: 630, t: '1 · TB-ED-LG-001' },
    { x: 1310, y: 842, t: '2 · TB-ED-LG-002', b: 1 }, { x: 1075, y: 842, t: '3 · TB-ED-LG-003', b: 1 },
    { x: 1345, y: 760, t: ['9 · drzwi wewn. (kod nieczytelny)', '9 · internal door (code illegible)'], b: 1 },
    { x: 1135, y: 322, t: 'TB-ED-LG-005', top: 1, grey: 1 }, { x: 1215, y: 314, t: 'TB-ED-LG-006', top: 1, grey: 1 },
    { x: 812, y: 905, t: ['LG Plantroom (Twój dopisek)', 'LG Plantroom (your note)'], left: 1 }
  ];
  var FLOORS = {
    lg: { name: ['Lower Ground (parter)', 'Lower Ground (ground floor)'], rooms: LG, doors: LGD, outer: [[30, 355], [805, 355], [805, 320], [1550, 320], [1550, 840], [805, 850], [805, 862], [285, 872]], vb: [20, 290, 1600, 790] },
    ug: { name: 'Upper Ground', rooms: UG, doors: UGD, outer: [[50, 378], [1500, 378], [1500, 875], [sl(875), 875]], vb: [20, 350, 1510, 560] }
  };
  // co wiadomo o pomieszczeniu (rejestr gaśnic i urządzeń, notatki Grzegorza) – PL z tłumaczeniem EN
  var INFO = {
    comms: {
      ext: [['1 szt. Firexo All Fires 2 l, 13A/34B/25F, model FXO 809-765-347-846, rok 2025, wisi na haczyku, plomba i zawleczka są', '1 × Firexo All Fires 2 l, 13A/34B/25F, model FXO 809-765-347-846, year 2025, hangs on a hook, seal and pin in place']],
      dev: [],
      miss: [['Numer seryjny – nienadrukowany, potrzebny nasz numer', 'Serial number – not printed, our own number needed'], ['Odczyt ciśnienia (gauge)', 'Pressure reading (gauge)'],
        ['Serwis roczny – jeszcze nie było', 'Annual service – not done yet'], ['Urządzenia w tym pomieszczeniu – nic nie wpisane', 'Equipment in this room – nothing entered']] },
    mech: {
      ext: [['1 szt. Firexo All Fires 2 l, 13A/34B/25F, wisi na haczyku, plomba i zawleczka są', '1 × Firexo All Fires 2 l, 13A/34B/25F, hangs on a hook, seal and pin in place']],
      dev: [],
      miss: [['Model, rok, certyfikaty gaśnicy', 'Extinguisher model, year, certificates'], ['Odczyt ciśnienia (gauge)', 'Pressure reading (gauge)'],
        ['Etykieta serwisowa – nie widać', 'Service label – not visible'], ['Urządzenia w tym pomieszczeniu – nic nie wpisane', 'Equipment in this room – nothing entered']] },
    prim: {
      ext: [['Firexo All Fires 2 l, 13A/34B/25F, wisi na haczyku, plomba i zawleczka są', 'Firexo All Fires 2 l, 13A/34B/25F, hangs on a hook, seal and pin in place']],
      dev: [],
      miss: [['Ile gaśnic w tym miejscu', 'How many extinguishers are here'], ['Model, rok, certyfikaty gaśnicy', 'Extinguisher model, year, certificates'],
        ['Odczyt ciśnienia (gauge)', 'Pressure reading (gauge)'], ['Etykieta serwisowa – nie widać', 'Service label – not visible'],
        ['Urządzenia w tym pomieszczeniu – nic nie wpisane', 'Equipment in this room – nothing entered']] },
    lgdiesel: {
      ext: [], dev: [],
      miss: [['Gaśnica – w apce jest punkt „Fire extinguisher”, ale nie jest jeszcze spisana', 'Extinguisher – the app has a “Fire extinguisher” point, but it is not recorded yet'],
        ['Urządzenia w tym pomieszczeniu – nic nie wpisane', 'Equipment in this room – nothing entered']] },
    jac: {
      ext: [],
      dev: [['Filtracja SPA i Plunge (4 filtry SPA + 1 Plunge, UV, chiller) i dozowanie chemii – czeka na Twoje TAK w „Do zatwierdzenia”', 'SPA and Plunge filtration (4 SPA filters + 1 Plunge, UV, chiller) and chemical dosing – waiting for your YES in “To approve”']],
      miss: [['Gaśnica – nie spisana', 'Extinguisher – not recorded'], ['Urządzenia – nic zatwierdzonego w rejestrze', 'Equipment – nothing approved in the register']] },
    lgpump: {
      ext: [], dev: [],
      miss: [['Kod pomieszczenia – na rysunku go nie ma', 'Room code – not on the drawing'], ['Gaśnica – nie spisana', 'Extinguisher – not recorded'],
        ['Urządzenia (pompy, sterowniki) – nic zatwierdzonego w rejestrze', 'Equipment (pumps, controllers) – nothing approved in the register']] },
    sec: {
      ext: [['Firexo All Fires 2 l, 13A/34B/25F, wisi na haczyku, plomba i zawleczka są; obok ręczny ostrzegacz P1/L2/M33', 'Firexo All Fires 2 l, 13A/34B/25F, hangs on a hook, seal and pin in place; manual call point P1/L2/M33 next to it']],
      dev: [['SB-B-LG-02 – Landlord Secondary Life Safety Panelboard 400A (ze schematu; czeka na Twoje TAK w „Do zatwierdzenia”)', 'SB-B-LG-02 – Landlord Secondary Life Safety Panelboard 400A (from the schematic; waiting for your YES in “To approve”)']],
      miss: [['Ile gaśnic w tym miejscu', 'How many extinguishers are here'], ['Model, rok, certyfikaty gaśnicy', 'Extinguisher model, year, certificates'],
        ['Odczyt ciśnienia (gauge)', 'Pressure reading (gauge)'], ['Etykieta serwisowa – nie widać', 'Service label – not visible']] },
    office: {
      ext: [['Brak – w biurze nie ma gaśnicy (Twoja informacja)', 'None – there is no extinguisher in the office (your information)']],
      dev: [['Centrala pożarowa Honeywell „CPU PANEL 1”', 'Honeywell fire alarm panel “CPU PANEL 1”'], ['Czerwona skrzynka na dokumenty pożarowe (Thompson AVC)', 'Red fire document box (Thompson AVC)'],
        ['Wyświetlacz „Read where it alarmed”', 'Display “Read where it alarmed”'], ['Plan stref pożarowych Tower B', 'Tower B fire zone plan'], ['Panel dotykowy Daikin', 'Daikin touch panel'],
        ['Kaseta klimatyzacji na suficie', 'Ceiling air-conditioning cassette'], ['Zielony przycisk zwolnienia drzwi + door release', 'Green door release button + door release'],
        ['Szafa rack Caymon (Furman, Netgear)', 'Caymon rack cabinet (Furman, Netgear)'], ['Walizka Palintest (próbki z fontann, Water Feature Checks)', 'Palintest case (fountain samples, Water Feature Checks)'],
        ['Kran „Office Sink” (Flushing TB, Tap Temperature TB)', 'Tap “Office Sink” (Flushing TB, Tap Temperature TB)']],
      miss: [['Nazwa pomieszczenia na planie – nieczytelna na zdjęciu', 'Room name on the plan – illegible in the photo']] }
  };
  var UWAGA = {
    tytul: ['Gaśnice spisane, ale bez miejsca na tym planie', 'Extinguishers recorded, but with no place on this plan'],
    pozycje: [['Wejście główne (recepcja, główny hol): 2 szt. na wspólnym stojaku – Firechief woda 6 l (13A) i Firechief CO₂ 2 kg (34B). Brakuje: etykiety serwisowej. Recepcji nie ma na tym rysunku.',
      'Main entrance (reception, main lobby): 2 on a shared stand – Firechief water 6 l (13A) and Firechief CO₂ 2 kg (34B). Missing: service label. Reception is not on this drawing.']]
  };
  // kolory rysunku: ciemny motyw apki (jak strona podglądu w trybie ciemnym)
  var K = { tlo: '#121c30', sciana: '#cfd9ea', pokoj: '#16223a', tekst: '#e6edf7', szary: '#93a1b8', apka: '#0f3b2a', apkaLinia: '#00b347',
    biuro: '#3d3013', biuroLinia: '#e0a100', bialy: '#ffffff', woda: '#123a5c', wodaLinia: '#2f7bff', drzwi: '#00d84a', wybor: '#2f7bff', gasnica: '#ef3b36', urzadzenie: '#2f7bff' };

  // ---------- stan ekranu ----------
  var S = { pietro: 'lg', zaznacz: false, wybrane: null, kropka: null, nowa: null, blad: '', szer: 0, widok: {} };
  var punktyPam = null, czeka = false;
  function zmiana() {
    if (czeka) return; czeka = true;
    (w.requestAnimationFrame || w.setTimeout).call(w, function () { czeka = false; w.dispatchEvent(new CustomEvent(ZDARZENIE)); });
  }

  // ---------- kropki: zapis w telefonie + synchronizacja przez Dysk ----------
  function wczytaj() {
    if (punktyPam) return punktyPam;
    var a = null; try { a = JSON.parse(w.localStorage.getItem(KLUCZ) || '{}'); } catch (e) { a = null; }
    punktyPam = a && typeof a === 'object' && !Array.isArray(a) ? a : {};
    return punktyPam;
  }
  // zapis zatwierdzony dopiero, gdy telefon go przyjął (bez udawanego sukcesu)
  function zapisz(a) {
    try { w.localStorage.setItem(KLUCZ, JSON.stringify(a)); } catch (e) { punktyPam = null; return false; }
    punktyPam = a;
    return true;
  }
  function zgloszone() { var Sy = w.OESTSynchronizacja; if (Sy) Sy.zmiana(MAGAZYN); }
  (function () {
    var Sy = w.OESTSynchronizacja; if (!Sy) return;
    Sy.zarejestruj(MAGAZYN, {
      odczyt: function () { return JSON.parse(JSON.stringify(wczytaj())); },
      zapis: function (zmiany) {
        var a = JSON.parse(JSON.stringify(wczytaj()));
        Object.keys(zmiany).forEach(function (id) { if (zmiany[id] === null) delete a[id]; else a[id] = zmiany[id]; });
        zapisz(a); zmiana();
      }
    });
  })();
  function punkty() { var a = wczytaj(); return Object.keys(a).map(function (id) { return Object.assign({ id: id }, a[id]); }); }
  function naPietrze() { return punkty().filter(function (p) { return (p.pietro || 'ug') === S.pietro; }); }

  // ---------- pomieszczenia ----------
  function F() { return FLOORS[S.pietro]; }
  function pokoj(id) { return F().rooms.filter(function (r) { return r.id === id; })[0] || null; }
  // plant room z listy apki (OEST_PPM.forms.plantRooms) po id – bez drugiej kopii nazw
  function zApki(r) {
    if (!r || !r.app) return '';
    var P = w.OEST_PPM, l = (P && P.forms && P.forms.plantRooms) || [], x = l.filter(function (p) { return p.key === r.app; })[0];
    return x ? x.name : r.app;
  }
  function nazwa(r) { return zApki(r) || L(r.name) || L(r.draw); }
  function naPlanie(r) { return L(r.short) || nazwa(r); }
  function miejsce(r) { return r ? nazwa(r) || w.OESTT('pomieszczenie bez nazwy', 'unnamed room') : w.OESTT('poza pomieszczeniem', 'outside the rooms'); }
  function wSrodku(x, y, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function pokojW(x, y) { return F().rooms.filter(function (r) { return wSrodku(x, y, r.pts); })[0] || null; }

  // ---------- widok (przesuwanie i powiększanie = zmiana viewBox obrazka) ----------
  // telefon: wycinek 4:3 na całą wysokość planu, przesuwany w bok (jak przewijanie na stronie podglądu); szeroki ekran: cały plan
  function proporcja() { var v = F().vb; return S.szer >= 900 ? v[3] / v[2] : 0.75; }
  function widok() {
    var v = S.widok[S.pietro];
    if (!v) { var b = F().vb, A = proporcja(), sz = Math.min(b[3] / A, b[2]); v = S.widok[S.pietro] = { x: b[0], y: b[1], w: sz }; v.h = sz * A; }
    return v;
  }
  function przytnij(v) {
    var b = F().vb, A = proporcja(), max = Math.max(b[2], b[3] / A), min = 150;
    v.w = Math.min(max, Math.max(min, v.w)); v.h = v.w * A;
    v.x = v.w >= b[2] ? b[0] + (b[2] - v.w) / 2 : Math.min(b[0] + b[2] - v.w, Math.max(b[0], v.x));
    v.y = v.h >= b[3] ? b[1] + (b[3] - v.h) / 2 : Math.min(b[1] + b[3] - v.h, Math.max(b[1], v.y));
    return v;
  }

  // ---------- obrazek SVG ----------
  function liczba(n) { return Math.round(n * 10) / 10; }
  function pkt(a) { return a.map(function (p) { return liczba(p[0]) + ',' + liczba(p[1]); }).join(' '); }
  function napis(x, y, s, o) {
    o = o || {};
    var e = w.OESTNarzedzia.esc;
    return '<text x="' + liczba(x) + '" y="' + liczba(y) + '" font-size="' + (o.rozmiar || 13) + '" fill="' + (o.kolor || K.tekst) + '" text-anchor="' + (o.kotwica || 'middle') +
      '" stroke="' + K.tlo + '" stroke-width="3" paint-order="stroke"' + (o.obrot ? ' transform="rotate(-90 ' + liczba(x) + ' ' + liczba(y) + ')"' : '') + '>' + e(s) + '</text>';
  }
  function wyglad(r) {
    var g = { fill: K.pokoj, stroke: K.sciana, sw: 2, dash: '' };
    if (r.kind === 'app') { g.fill = K.apka; g.stroke = K.apkaLinia; g.sw = 2.5; }
    if (r.kind === 'office') { g.fill = K.biuro; g.stroke = K.biuroLinia; g.sw = 2.5; }
    if (r.cls === 'zone' || r.cls === 'void' || r.cls === 'lift') g.fill = 'none';
    if (r.cls === 'zone') g.dash = '3 4';
    if (r.cls === 'void') g.dash = '6 5';
    if (!r.draw && !r.name) g.fill = K.bialy; // bez nazwy na rysunku – do podpisania
    if (r.id === S.wybrane) { g.stroke = K.wybor; g.sw = 4; }
    return g;
  }
  function svg() {
    var f = F(), v = widok(), A = proporcja(), o = [];
    o.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [v.x, v.y, v.w, v.h].map(liczba).join(' ') + '" width="1000" height="' + Math.round(1000 * A) + '" font-family="Inter,Roboto,system-ui,sans-serif">');
    o.push('<rect x="-5000" y="-5000" width="12000" height="12000" fill="' + K.tlo + '"/>');
    o.push('<polygon points="' + pkt(f.outer) + '" fill="none" stroke="' + K.sciana + '" stroke-width="5"/>');
    f.rooms.forEach(function (r) {
      var g = wyglad(r);
      o.push('<polygon points="' + pkt(r.pts) + '" fill="' + g.fill + '" stroke="' + g.stroke + '" stroke-width="' + g.sw + '"' + (g.dash ? ' stroke-dasharray="' + g.dash + '"' : '') + '/>');
      var t = naPlanie(r), maly = r.small ? { rozmiar: 10.5, kolor: K.szary } : {};
      if (t && r.lx != null) {
        if (r.vert) o.push(napis(r.lx, r.ly, t, Object.assign({ obrot: 1 }, maly)));
        else { o.push(napis(r.lx, r.ly - (r.code ? 3 : 0), t, maly)); if (r.code && !r.small) o.push(napis(r.lx, r.ly + 13, r.code, { rozmiar: 10.5, kolor: K.szary })); }
      }
      (r.feat || []).forEach(function (x) {
        if (x.sq) { o.push('<rect x="' + x.sq[0] + '" y="' + x.sq[1] + '" width="' + x.sq[2] + '" height="' + x.sq[3] + '" rx="6" fill="' + K.woda + '" stroke="' + K.wodaLinia + '" stroke-width="2"/>'); o.push(napis(x.sq[0] + x.sq[2] / 2, x.sq[1] + x.sq[3] / 2 + 4, x.t)); }
        else { o.push('<circle cx="' + x.c[0] + '" cy="' + x.c[1] + '" r="' + x.c[2] + '" fill="' + K.woda + '" stroke="' + K.wodaLinia + '" stroke-width="2"/>'); o.push(napis(x.c[0], x.c[1] + x.c[2] + 14, x.t)); }
      });
    });
    f.doors.forEach(function (d) {
      o.push('<rect x="' + liczba(d.x - 7) + '" y="' + liczba(d.y - 7) + '" width="14" height="14" rx="3" fill="' + (d.grey ? K.szary : K.drzwi) + '"/>');
      var m = { rozmiar: 10, kolor: K.szary, kotwica: d.right ? 'start' : (d.b || d.top) ? 'middle' : 'end' }, t = L(d.t);
      if (d.top) o.push(napis(d.x, d.y - 14, t, m)); else if (d.right) o.push(napis(d.x + 14, d.y + 4, t, m));
      else if (d.b) o.push(napis(d.x, d.y + 22, t, m)); else o.push(napis(d.x - 26, d.y + 4, t, m));
    });
    naPietrze().forEach(function (p) {
      o.push('<circle cx="' + liczba(p.x) + '" cy="' + liczba(p.y) + '" r="9" fill="' + (p.typ === 'gasnica' ? K.gasnica : K.urzadzenie) + '" stroke="#fff" stroke-width="2.5"/>');
    });
    if (S.nowa) o.push('<circle cx="' + S.nowa.x + '" cy="' + S.nowa.y + '" r="9" fill="none" stroke="' + K.wybor + '" stroke-width="3"/>');
    o.push('</svg>');
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.join(''));
  }

  // ---------- karta pod planem ----------
  function typTekst(t) { return t === 'gasnica' ? w.OESTT('Gaśnica', 'Extinguisher') : w.OESTT('Urządzenie', 'Device'); }
  function kartaPokoju(r) {
    var i = INFO[r.id], T = w.OESTT, pusto = T('Nic nie wpisane.', 'Nothing entered.');
    var moje = naPietrze().filter(function (p) { return p.room === r.id; });
    var zazn = { id: 'zaznaczone', tytul: T('Zaznaczone na planie', 'Marked on the plan'), pusto: T('Brak kropek.', 'No dots.'),
      pozycje: moje.map(function (p) { return typTekst(p.typ) + ': ' + (p.nazwa || T('(bez nazwy)', '(no name)')); }) };
    var kod = (r.code || T('bez kodu', 'no code')) + (r.name || r.app ? ' · ' + T('na rysunku: ', 'on the drawing: ') + L(r.draw) : '') + (r.app ? ' · ' + T('w apce: ', 'in the app: ') + r.app : '');
    var k = { rodzaj: 'pomieszczenie', id: r.id, tytul: nazwa(r) || T('Pomieszczenie bez nazwy', 'Unnamed room'), kod: kod, tekst: '', sekcje: [] };
    if (i) k.sekcje = [
      { id: 'ext', tytul: T('Gaśnice', 'Extinguishers'), pozycje: i.ext.map(L), pusto: pusto },
      { id: 'dev', tytul: T('Urządzenia', 'Equipment'), pozycje: i.dev.map(L), pusto: pusto },
      { id: 'miss', tytul: T('Czego brakuje', 'What is missing'), pozycje: i.miss.map(L), pusto: pusto, brak: true }, zazn];
    else { k.tekst = r.draw ? T('Tego pomieszczenia nie ma na liście w apce i nie ma o nim danych w rejestrze.', 'This room is not on the app list and the register has no data about it.')
      : T('Na rysunku brak nazwy. Powiedz, co to za pomieszczenie, a podpiszę je.', 'The drawing has no name here. Say what this room is and it will be labelled.'); k.sekcje = [zazn]; }
    return k;
  }
  function karta() {
    if (S.kropka) {
      var p = punkty().filter(function (x) { return x.id === S.kropka; })[0];
      if (p) return { rodzaj: 'kropka', id: p.id, tytul: typTekst(p.typ), kod: (p.nazwa || w.OESTT('(bez nazwy)', '(no name)')) + ' · ' + miejsce(pokoj(p.room)) + (p.kiedy ? ' · ' + w.OESTNarzedzia.dmmrrrrhmm(p.kiedy) : '') };
      S.kropka = null;
    }
    var r = S.wybrane ? pokoj(S.wybrane) : null;
    return r ? kartaPokoju(r) : null;
  }

  function dane() {
    var T = w.OESTT;
    return {
      opis: T('Plany narysowane od nowa ze zdjęć planów ze ściany. Układ jest schematyczny, nazwy i kody są z rysunku. Białe pomieszczenia czekają na podpis.',
        'Plans redrawn from photos of the wall plans. The layout is schematic; names and codes are from the drawing. White rooms are waiting for a name.'),
      pietra: ['lg', 'ug'].map(function (id) { return { id: id, nazwa: L(FLOORS[id].name) }; }),
      pietro: S.pietro, zaznacz: S.zaznacz, blad: S.blad,
      podpowiedz: S.zaznacz ? T('Stuknij miejsce na planie, gdzie stoi gaśnica albo urządzenie.', 'Tap the spot on the plan where an extinguisher or a device is.')
        : T('Stuknij pomieszczenie, żeby zobaczyć, co w nim jest.', 'Tap a room to see what is in it.'),
      obraz: svg(), karta: karta(),
      legenda: [
        { id: 'apka', ikona: 'kwadrat', kolor: 'success', tekst: T('Pomieszczenie z apki', 'Room in the app') },
        { id: 'biuro', ikona: 'kwadrat', kolor: 'warning', tekst: T('Biuro (Twoje zaznaczenie)', 'Office (your marking)') },
        { id: 'bez-nazwy', ikona: 'kwadrat', kolor: 'light', tekst: T('Bez nazwy – do podpisania', 'No name – to be labelled') },
        { id: 'drzwi', ikona: 'kwadrat', kolor: 'success', tekst: T('Zielone drzwi z planu', 'Green doors from the plan') },
        { id: 'gasnica', ikona: 'kropka', kolor: 'danger', tekst: T('Gaśnica', 'Extinguisher') },
        { id: 'urzadzenie', ikona: 'kropka', kolor: 'primary', tekst: T('Urządzenie', 'Device') }],
      uwaga: { tytul: L(UWAGA.tytul), pozycje: UWAGA.pozycje.map(L) }
    };
  }

  // ---------- akcje ----------
  function akcja(nazwa, arg) {
    if (nazwa === 'pietro' && FLOORS[arg]) { S.pietro = arg; S.zaznacz = false; S.wybrane = S.kropka = S.nowa = null; S.blad = ''; }
    else if (nazwa === 'zaznacz') { S.zaznacz = !S.zaznacz; S.blad = ''; }
    else if (nazwa === 'wroc') { var p = punkty().filter(function (x) { return x.id === S.kropka; })[0]; S.kropka = null; S.wybrane = p && p.room ? p.room : null; }
    zmiana();
  }
  function wejdz() { S.zaznacz = false; S.nowa = null; S.blad = ''; zmiana(); }
  function szerokosc(px) {
    var stara = proporcja(); S.szer = px || 0;
    if (proporcja() !== stara) S.widok = {};
    zmiana();
  }
  function przesun(dx, dy) { var v = widok(); v.x -= dx * v.w; v.y -= dy * v.h; przytnij(v); zmiana(); }
  function powieksz(k, fx, fy) {
    var v = widok(), px = v.x + fx * v.w, py = v.y + fy * v.h;
    v.w = v.w / k; przytnij(v); v.x = px - fx * v.w; v.y = py - fy * v.h; przytnij(v); zmiana();
  }
  function stuk(fx, fy, tol) {
    var v = widok(), x = v.x + fx * v.w, y = v.y + fy * v.h, prog = Math.max(9, (tol || 0) * v.w);
    var traf = naPietrze().filter(function (p) { return Math.hypot(p.x - x, p.y - y) <= prog; })[0];
    if (!S.zaznacz) {
      if (traf) { S.kropka = traf.id; S.wybrane = null; }
      else { var r0 = pokojW(x, y); S.kropka = null; S.wybrane = r0 ? r0.id : null; }
      zmiana(); return null;
    }
    if (traf) return null; // jak na stronie podglądu: w trybie „Zaznacz” kropka nie reaguje
    var r = pokojW(x, y);
    S.nowa = { x: Math.round(x), y: Math.round(y), room: r ? r.id : '', pietro: S.pietro };
    zmiana();
    return { miejsce: miejsce(r) };
  }
  function anuluj() { var n = S.nowa; S.nowa = null; if (n && n.room) { S.wybrane = n.room; S.kropka = null; } zmiana(); }
  function dodaj(o) {
    var n = S.nowa; if (!n) return false;
    var a = Object.assign({}, wczytaj()), id = w.crypto.randomUUID();
    a[id] = { x: n.x, y: n.y, room: n.room, pietro: n.pietro, typ: o && o.typ === 'urzadzenie' ? 'urzadzenie' : 'gasnica', nazwa: String((o && o.nazwa) || '').trim(), kiedy: new Date().toISOString() };
    S.nowa = null;
    if (!zapisz(a)) { S.blad = w.OESTT('Nie zapisano – brak miejsca w telefonie.', 'Not saved – no space on the phone.'); zmiana(); return false; }
    zgloszone();
    S.blad = ''; S.zaznacz = false; S.kropka = null; S.wybrane = n.room || null;
    zmiana(); return true;
  }
  function usun(id) {
    var a = Object.assign({}, wczytaj()), p = a[id]; if (!p) return false;
    delete a[id];
    if (!zapisz(a)) { S.blad = w.OESTT('Nie udało się usunąć.', 'Could not delete.'); zmiana(); return false; }
    zgloszone();
    S.blad = ''; S.kropka = null; S.wybrane = p.room || null;
    zmiana(); return true;
  }

  w.OESTPlanTB = { dane: dane, akcja: akcja, wejdz: wejdz, szerokosc: szerokosc, przesun: przesun, powieksz: powieksz, stuk: stuk, dodaj: dodaj, anuluj: anuluj, usun: usun };
})(window);
