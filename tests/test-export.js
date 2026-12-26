/* Testlauf: Exportseite — was abgegeben ist, muss man sehen.
   Abgemeldet. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const DATEI = process.argv[2] || path.join(__dirname, '..', 'index.html');
const roh = fs.readFileSync(DATEI, 'utf8');
const vc = new VirtualConsole();
['jsdomError','error','warn'].forEach(e => vc.on(e, () => {}));

const dom = new JSDOM(roh, {
  url: 'https://moji-app.at/', runScripts: 'dangerously',
  pretendToBeVisual: true, virtualConsole: vc
});

/* ─── Zurueck vom PDF, seit 27.09.2026 ───
   Zwei weitere Starts: einer mit frischem Vermerk (so, als kaeme man
   gerade vom PDF zurueck) und einer mit einem alten. */
const zuStart = alter => new JSDOM(roh, {
  url: 'https://moji-app.at/', runScripts: 'dangerously',
  pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w){ w.localStorage.setItem('moji.pdf.zurueck', String(Date.now() - alter)); }
});
const rueck = zuStart(30 * 1000);
const alt   = zuStart(11 * 60 * 1000);

/* jsPDF hineinreichen: der CDN-Aufruf laeuft in jsdom nicht, aber ohne
   ihn liesse sich die Seite nicht bauen. */
try {
  const jsPDFmod = require('jspdf/dist/jspdf.node.js');
  dom.window.jspdf = { jsPDF: jsPDFmod.jsPDF };
} catch(e) { console.warn('jsPDF fehlt — die Seitenpruefungen fallen aus'); }

const pruef = `
window.__E = [];
function ok(n, b, z){ window.__E.push({ n:n, ok:!!b, z: z===undefined?'':String(z) }); }

ok('Abgemeldet (UID === null)', UID === null, 'UID=' + UID);

ME = normalize({ id:'t', vorname:'Marco', nachname:'Reimair', dob:'1990-05-04', av:3 });
var TAG = 864e5, JETZT = 1757700000000;   /* fester Zeitpunkt, kein Date.now() */

/* ── 1 · Das Exportbuch fuehrt wirklich Buch ── */
ME.exp = {};
merkeExporte([{ y:2026, m:0 }, { y:2026, m:1 }]);
ok('merkeExporte traegt beide Monate ein', expAnzahl() === 2, expAnzahl());
ok('Mit Zeitstempel', typeof ME.exp['2026-0'] === 'number', ME.exp['2026-0']);
merkeExporte([{ y:2026, m:0 }]);
ok('Zweimal derselbe Monat zaehlt nur einmal', expAnzahl() === 2, expAnzahl());

/* ── 2 · Die Kachel zeigt es ──
   Das war der Kern der Meldung: abgegeben wurde mitgefuehrt, aber
   nirgends angezeigt. Man sah einen Jahrgang erledigter Monate und
   keinen Unterschied zum leeren. */
ME.exp = {};
[0,1,2,3,4,5,6,7].forEach(function(m){ ME.exp['2026-'+m] = JETZT - (250 - m*30) * TAG; });
ME.exp['2025-10'] = JETZT - 320 * TAG;
EX.year = 2026;
EX.set = new Set(['2026-7','2026-8']);
go('v-export'); exYear();
var kacheln = document.querySelectorAll('#ex-months .chip');
ok('Zwoelf Kacheln', kacheln.length === 12, kacheln.length);
ok('Acht tragen den Haken', document.querySelectorAll('#ex-months .chip.fertig').length === 8,
   document.querySelectorAll('#ex-months .chip.fertig').length);
ok('Jaenner ist abgegeben und nicht gewaehlt',
   kacheln[0].classList.contains('fertig') && !kacheln[0].classList.contains('on'));
ok('September ist gewaehlt und nicht abgegeben',
   kacheln[8].classList.contains('on') && !kacheln[8].classList.contains('fertig'));
ok('August ist beides zugleich',
   kacheln[7].classList.contains('on') && kacheln[7].classList.contains('fertig'),
   kacheln[7].className);
ok('Der Haken steckt nur in abgegebenen Kacheln',
   document.querySelectorAll('#ex-months .exhaken').length === 8,
   document.querySelectorAll('#ex-months .exhaken').length);
ok('Vorlesegeraete bekommen beides als Text',
   /schon abgegeben/.test(kacheln[7].getAttribute('aria-label'))
   && /gewählt/.test(kacheln[7].getAttribute('aria-label')),
   kacheln[7].getAttribute('aria-label'));

/* ── 3 · Die Zeile darunter sagt es auch ── */
/* Sichtbar ist das Siegel mit der Zahl, vorgelesen der ganze Satz. */
var sagtAb = function(){ var e = document.querySelector('#ex-note em'); return e ? e.getAttribute('aria-label') : ''; };
ok('Hinweis nennt die schon abgegebenen', sagtAb() === '1 davon schon abgegeben', sagtAb());
ok('Mit Siegel und Zahl', !!document.querySelector('#ex-note .siegel svg') && document.querySelector('#ex-note em').textContent === '1');
EX.set = new Set(['2026-0']); exYear();
ok('Ein einzelner schon abgegebener Monat',
   sagtAb() === 'schon abgegeben' && /abgegeben/.test(document.querySelector('#ex-note').textContent),
   document.querySelector('#ex-note').textContent);
EX.set = new Set(['2026-0','2026-1']); exYear();
ok('Und wenn es alle sind', sagtAb() === 'alle schon abgegeben', sagtAb());
EX.set = new Set(['2026-8']); exYear();
ok('Ein frischer Monat bekommt keinen Zusatz',
   !/abgegeben/.test(document.querySelector('#ex-note').textContent),
   document.querySelector('#ex-note').textContent);

/* ── 3b · Das Blatt in klein (seit 25.12.2026) ──
   Es zeigt, was gleich unterschrieben wird. Darum muss es dasselbe sagen
   wie das PDF. */
{
  const q = s => document.querySelector(s), qa = s => Array.from(document.querySelectorAll(s));
  const expAlt = ME.exp, evAlt = ME.events, schedAlt = ME.sched;
  ME.sched = defaultSched(); ME.exp = { '2026-0':1 };
  ME.events = {}; [[4,'urlaub'],[5,'urlaub'],[11,'krank']].forEach(function(p){ ME.events[key(2026, 7, p[0])] = { t:p[1], s:'full', text:'', aw:false }; });
  const waehl = l => { EX.set = new Set(l); exYear(); };
  const blaetter = () => qa('#ex-stapel .exv-blatt').map(b => b.dataset.k + (b.classList.contains('p0') ? ' vorn' : ''));
  const summe = l => l.reduce((a, m) => a + monthSums(monthRows(ME, 2026, m)).total, 0);

  waehl(['2026-7']);
  ok('Ein Monat heisst beim Namen', q('#ex-titel').textContent === 'August' && q('#ex-note').textContent === '2026', q('#ex-titel').textContent + ' ' + q('#ex-note').textContent);
  ok('Und liegt als ein Blatt da', blaetter().join() === '2026-7 vorn', blaetter().join());
  ok('Die Stunden sind die Gesamtstunden des PDFs', +q('#ex-std-z').dataset.wert === summe([7]) && summe([7]) > 100, q('#ex-std-z').dataset.wert + ' / ' + summe([7]));
  const rows = monthRows(ME, 2026, 7), bl = blattBloecke(ME, rows);
  const striche = qa('#ex-stapel rect[height="1.5"]').map(r => r.getAttribute('fill'));
  const soll = rows.reduce((a, r, i) => a + bl.bloecke[i].filter(b => b[2] || r.type).length, 0);
  ok('Ein Strich je Block, wie im PDF', striche.length === soll && soll > 30, striche.length + ' / ' + soll);
  ok('Urlaub und Krankenstand in ihren Farben',
     striche.filter(f => f === exFarbe(TYPES.urlaub.pdf)).length === 4 && striche.filter(f => f === exFarbe(TYPES.krank.pdf)).length === 2,
     striche.filter(f => f !== exFarbe(PAP.arbeit)).join(' '));
  ok('Darunter steht, was frei war', /2 Urlaub/.test(q('#ex-teile').textContent) && /1 krank/.test(q('#ex-teile').textContent), q('#ex-teile').textContent);
  ok('Der Balken zeigt nur, was es gibt', qa('#ex-balken i.da').length === qa('#ex-teile span').length + 1, qa('#ex-balken i.da').length);
  const teile = exTeile(monthSums(rows)).reduce((a, x) => a + x[0], 0);
  ok('Und seine Teile ergeben das Ganze', Math.abs(teile - summe([7])) < 0.005, teile);
  ok('Kein Siegel, solange nichts abgegeben ist', !q('#ex-stapel .exv-blatt circle'));

  waehl(['2026-0']);
  ok('Abgegeben: das Siegel sitzt auch auf dem Blatt', !!q('#ex-stapel .exv-blatt circle'));
  waehl(['2026-8','2026-6','2026-7']);
  ok('Drei am Stueck: von bis', q('#ex-titel').textContent === '3 Monate' && q('#ex-note').textContent === 'Jul – Sep 2026', q('#ex-note').textContent);
  ok('Zuletzt angetippt liegt vorn', blaetter().sort().join() === '2026-6,2026-7 vorn,2026-8', blaetter().join());
  ok('Die Stunden zaehlen zusammen', Math.abs(+q('#ex-std-z').dataset.wert - summe([6,7,8])) < 0.005, q('#ex-std-z').dataset.wert);
  waehl(['2026-0','2026-3','2025-10','2026-7','2026-8']);
  ok('Mit Luecken werden sie aufgezaehlt', q('#ex-note span').textContent === 'Nov 2025 · Jän, Apr, Aug, Sep 2026', q('#ex-note span').textContent);
  ok('Mehr als drei Blaetter liegen nie da', blaetter().length === 3, blaetter().length);
  waehl([]);
  ok('Ohne Auswahl: kein Blatt, kein Knopf, eine Frage', !blaetter().length && q('#ex-go').disabled && q('#ex-vor').classList.contains('leer') && /Welcher Monat/.test(q('#ex-note').textContent), q('#ex-note').textContent);
  ok('Ganze Stunden ohne Nullen, halbe mit Komma', exKurz(200) === '200' && exKurz(162.5) === '162,5' && exKurz(7.75) === '7,75' && exKurz(0) === '0' && exKurz(100) === '100', [200,162.5,7.75,0,100].map(exKurz).join(' '));

  /* Der Knopf oben: wie viel weg ist, und der Weg zum Verlauf. */
  ME.exp = { '2026-0':1, '2026-1':1, '2026-2':1 }; exYear();
  ok('Oben steht, wie viele abgegeben sind', !q('#ex-histbtn').hidden && q('#ex-hist-n').textContent === '3' && /3 Monate abgegeben/.test(q('#ex-histbtn').getAttribute('aria-label')), q('#ex-histbtn').getAttribute('aria-label'));
  ME.exp = {}; exYear();
  ok('Ohne Abgabe ist er weg', q('#ex-histbtn').hidden);

  /* Die Kacheln bleiben stehen, nur ihr Zustand wechselt. */
  EX.year = 2026; exYear(); const kach = q('#ex-months [data-m="7"]');
  kach.click();
  ok('Ein Tipp waehlt, ohne die Kachel auszutauschen', q('#ex-months [data-m="7"]') === kach && kach.classList.contains('on') && EX.set.has('2026-7'));
  kach.click();
  ok('Der naechste nimmt sie wieder heraus', !kach.classList.contains('on') && !EX.set.has('2026-7') && !blaetter().length);

  /* Frisch abgegeben: das Siegel springt auf, aber nur dieses eine Mal. */
  merkeExporte([{ y:2026, m:4 }]); exYear();
  ok('Frisch abgegeben springt das Siegel auf', !!q('#ex-months [data-m="4"] .exhaken.neu'));
  exYear();
  ok('Danach sitzt es ruhig', !!q('#ex-months [data-m="4"] .exhaken') && !q('#ex-months .exhaken.neu'));
  merkeExporte([{ y:2026, m:4 }]); exYear();
  ok('Noch einmal abgegeben: nichts springt', !q('#ex-months .exhaken.neu'));
  $$('.qdone').forEach(e => e.remove());
  ME.exp = expAlt; ME.events = evAlt; ME.sched = schedAlt; exYear();
}

/* ── 4 · Der Zeitstempel rechnet in Ortszeit ──
   Frueher new Date(ts).toISOString().slice(0,10) — also UTC. Wer um
   halb eins nachts exportierte, bekam den Vortag angezeigt. */
var nachts = new Date(2026, 0, 5, 0, 30).getTime();
ok('Halb eins nachts bleibt der 5. Jaenner',
   fmtStempel(nachts) === '5. Jän 2026 um 00:30', fmtStempel(nachts));
var abends = new Date(2026, 6, 20, 23, 45).getTime();
ok('Und spaet abends der 20. Juli',
   fmtStempel(abends) === '20. Jul 2026 um 23:45', fmtStempel(abends));

/* ── 5 · Der Verlauf sagt, was welches Datum ist ──
   "Dezember" links und "27.11.2025" rechts, ohne ein Wort dazwischen,
   las sich wie ein Widerspruch. */
EX.set = new Set();
malVerlauf();
var zeilen = document.querySelectorAll('#vl-liste .exh-z');
ok('Neun Zeilen im Verlauf', zeilen.length === 9, zeilen.length);
ok('Jede Zeile sagt, wann abgegeben wurde',
   [].every.call(zeilen, function(z){ return /abgegeben am .* um \\d\\d:\\d\\d/.test(z.textContent); }),
   zeilen[0].textContent.replace(/\\s+/g,' '));
ok('Jede Zeile traegt den Haken',
   document.querySelectorAll('#vl-liste .exh-hk svg').length === 9);
ok('Nach Jahren gruppiert',
   document.querySelectorAll('#vl-liste .exh-jahr').length === 2,
   document.querySelectorAll('#vl-liste .exh-jahr').length);
ok('Neueste zuerst', zeilen[0].textContent.indexOf('August') === 0, zeilen[0].textContent.slice(0,12));

/* ── 6 · Der zweite Knopf ist weg ── */
ok('Kein "eigene Datei pro Monat" mehr', !document.querySelector('#ex-single'));
ok('Der Exportknopf steht noch', !!document.querySelector('#ex-go'));
ok('buildPdf nimmt nur noch die Liste', buildPdf.length === 1, buildPdf.length);

/* ── 7 · Die Seite selbst ──
   Sie muss zwei Dinge zugleich sein: eine Aufzeichnung nach § 26 AZG
   und etwas, das man gern in der Hand haelt. Geprueft wird hier das
   Erste — dass jede Pflichtangabe darauf steht und nichts abstuerzt.
   Wie es aussieht, steht als Bild im Commit. */
if (window.jspdf && window.jspdf.jsPDF) {
  ME = normalize({ id:'t', vorname:'Marco', nachname:'Reimair', dob:'1990-05-04', av:3 });
  ME.events['2026-01-14'] = { t:'urlaub', s:'full', text:'', aw:false };
  ME.events['2026-01-15'] = { t:'krank',  s:'full', text:'', aw:false };
  ME.events['2026-01-16'] = { t:'eigen',  s:'vm',   text:'Schulung', aw:false };
  ME.events['2026-01-20'] = { t:'zeit',   s:'full', text:'', za:-4 };

  var doc = new window.jspdf.jsPDF({ unit:'mm', format:'a4', orientation:'portrait', compress:true });
  var geknallt = null;
  try { drawPage(doc, ME, 2026, 0); } catch(e){ geknallt = String(e); }
  ok('Die Seite baut sich ohne Absturz', !geknallt, geknallt);
  ok('Ohne Unterschrift steckt die Blockhandschrift im Dokument', doc.__schriften.MojiHand === true);
  ['MojiText', 'MojiFett', 'MojiBrico', 'MojiHand'].forEach(function(n){
    ok('Angemeldet: ' + n, doc.__schriften[n] === true && Object.keys(doc.getFontList()).indexOf(n) >= 0,
       Object.keys(doc.getFontList()).join(',')); });

  /* Jede Pflichtangabe muss im Text der Seite stehen. */
  var roh = doc.output();
  ok('Ein PDF kommt heraus', roh.slice(0,5) === '%PDF-', roh.slice(0,8));
  ok('Zweimal aufrufen aendert nichts an der Schrift',
     handAn(doc) === true);

  /* ── Ab hier das Blatt vom 25.12.2026. blatt() zeichnet einen Monat und
     merkt sich, was wo steht — jede Pruefung liest vom fertigen Blatt. */
  var blatt = function(p, y, m){
    var d = new window.jspdf.jsPDF({ unit:'mm', format:'a4', orientation:'portrait', compress:true });
    var B = { t:[], bilder:[], pillen:[], links:[], knall:null, doc:d }, echt = d.text.bind(d), bild = d.addImage.bind(d), rund = d.roundedRect.bind(d), link = d.link.bind(d);
    d.text = function(t, x, yy, o){ var w = d.getTextWidth(String(t)), al = (o && o.align) || 'left';
      B.t.push({ t:String(t), x:x, y:yy, w:w, gr:d.getFontSize(), al:al, winkel:(o && o.angle) || 0,
                 l: al === 'right' ? x - w : al === 'center' ? x - w/2 : x, r: al === 'right' ? x : al === 'center' ? x + w/2 : x + w }); return echt(t, x, yy, o); };
    d.addImage = function(a, b, x, yy, w, h, n, k){ B.bilder.push({ n:n, x:x, y:yy, w:w, h:h }); return bild(a, b, x, yy, w, h, n, k); };
    d.roundedRect = function(x, yy, w, h, a, b, s){ B.pillen.push({ x:x, y:yy, w:w, h:h, c:d.getFillColor() }); return rund(x, yy, w, h, a, b, s); };
    d.link = function(x, yy, w, h, o){ B.links.push(o && o.url); return link(x, yy, w, h, o); };
    try { drawPage(d, p, y, m); } catch(e){ B.knall = String(e && e.stack || e); }
    B.hat = function(s){ return B.t.some(function(e){ return e.t === s; }); };
    B.zeile = function(tag){ var k = B.t.filter(function(e){ return e.t === tag; })[0]; return k ? B.t.filter(function(e){ return !e.winkel && Math.abs(e.y - k.y) < 0.02; }) : []; };
    B.sagt = function(tag){ return B.zeile(tag).map(function(e){ return e.t; }).join('|'); };
    return B;
  };

  /* Jede Pflichtangabe, und jeder Tag mit seinen Zahlen. */
  var bj = blatt(ME, 2026, 0);
  ok('Jaenner baut sich', !bj.knall, bj.knall);
  ['ARBEITSZEITAUFZEICHNUNG', 'gemäß § 26 AZG', 'Marco Reimair', '04.05.1990', EMPLOYER, '01.01.2026 – 31.01.2026'].forEach(function(s){
    ok('Auf dem Blatt: ' + s, bj.hat(s)); });
  ok('Der Monat steht gross oben', bj.t.some(function(e){ return e.t === MONTHS[0] + ' 2026' && e.gr > 28; }));
  var rj = monthRows(ME, 2026, 0), falsch = [];
  rj.forEach(function(r){ var z = bj.sagt(p2(r.day) + '.01.'), soll = [];
    if(r.vmFrom) soll.push(r.vmFrom + ' – ' + r.vmTo); if(r.nmFrom) soll.push(r.nmFrom + ' – ' + r.nmTo);
    if(r.pause > 0) soll.push(fmtH(r.pause)); if(r.work > 0) soll.push(fmtH(r.work));
    if(!z || soll.some(function(s){ return ('|' + z + '|').indexOf('|' + s + '|') < 0; })) falsch.push(r.day + ': ' + z); });
  ok('31 Tage, jeder mit seinen Uhrzeiten, der Pause und den Stunden', rj.length === 31 && !falsch.length, falsch.join(' / '));

  /* Die Summen: im Balken, in der Summenzeile und in der Karte dieselben. */
  var sj = monthSums(rj);
  ok('Die eine Zahl ist die Gesamtsumme', bj.t.some(function(e){ return e.t === fmtH(sj.total) && e.gr > 20; }), fmtH(sj.total));
  [sj.work, sj.urlaub, sj.krank, sj.feier, sj.sonst, sj.zeit].forEach(function(v, i){
    ok('Summe ' + (i + 1) + ' steht oben', bj.t.some(function(e){ return e.t === fmtH(v) && e.gr === 10.4; }), fmtH(v)); });
  ok('Die Summenzeile nennt Pausen, Stunden und Angerechnetes',
     bj.sagt('Summe') === ['Summe', fmtH(sj.pause), fmtH(sj.work), fmtH(sj.total - sj.work) + ' h', 'Abwesend und angerechnet'].join('|'), bj.sagt('Summe'));
  var zahlAus = function(t){ return parseFloat(t.replace(',', '.')); };
  var spalte = function(B, x){ return B.t.filter(function(e){ return e.al === 'right' && Math.abs(e.x - x) < 0.01 && e.y > 87 && /^[0-9]+,[0-9]+( h)?$/.test(e.t); }); };
  [[137, 'Stunden'], [196, 'angerechnet']].forEach(function(p1){ var sp = spalte(bj, p1[0]), letzte = zahlAus(sp[sp.length - 1].t), summe = sp.slice(0, -1).reduce(function(a, e){ return a + zahlAus(e.t); }, 0);
    ok('Die Spalte ' + p1[1] + ' ergibt zusammengezaehlt ihre Summe', sp.length > 3 && Math.abs(summe - letzte) < 0.005, summe + ' / ' + letzte); });

  /* Der Zeitstrahl: ein Block je Arbeitsblock, in der Farbe des Tages. */
  var strahl = function(B, tag){ var z = B.zeile(tag)[0]; return B.pillen.filter(function(q){ return q.h === 2.5 && Math.abs(q.y + 1.25 - (z.y - 0.95)) < 0.02; }); };
  /* jsPDF rundet Farben um eine Stufe. */
  var farbe = function(q, c){ return !!q && [1, 3, 5].every(function(i, n){ return Math.abs(parseInt(q.c.slice(i, i + 2), 16) - c[n]) <= 1; }); };
  ok('Ein Arbeitstag: zwei zarte Bloecke', strahl(bj, '13.01.').length === 2 && strahl(bj, '13.01.').every(function(q){ return farbe(q, PAP.arbeit); }), JSON.stringify(strahl(bj, '13.01.')));
  ok('Ein Urlaubstag: dieselben Bloecke in der Urlaubsfarbe', strahl(bj, '14.01.').length === 2 && strahl(bj, '14.01.').every(function(q){ return farbe(q, TYPES.urlaub.pdf); }));
  ok('Halber Tag: erst die Kategorie, dann Arbeit', strahl(bj, '16.01.').length === 2 && farbe(strahl(bj, '16.01.')[0], TYPES.eigen.pdf) && farbe(strahl(bj, '16.01.')[1], PAP.arbeit));
  ok('Der freie Sonntag bleibt leer', strahl(bj, '11.01.').length === 0);

  /* Wochen am Rand: Summe nur fuer ganze Wochen. */
  var kw = bj.t.filter(function(e){ return e.winkel === 90; }).map(function(e){ return e.t; });
  ok('KW 2 ist ganz und traegt ihre Summe', kw.indexOf('KW 2  ·  ' + fmtH(rj.slice(4, 11).reduce(function(a, r){ return a + r.work; }, 0)) + ' h') >= 0, kw.join(' | '));
  ok('KW 1 beginnt im alten Jahr: nur der Name', kw.indexOf('KW 1') >= 0, kw.join(' | '));

  /* Alles auf einer Seite: jeder Monat der naechsten zwei Jahre. */
  var eng = [];
  for(var mm = 0; mm < 24; mm++){ var bm = blatt(ME, 2026 + Math.floor(mm / 12), mm % 12);
    var fein = bm.t.filter(function(e){ return e.t.indexOf('Tage je Kalendertag') === 0; })[0], unten = bm.t.filter(function(e){ return e.t === 'Marco Reimair'; }).pop();
    if(bm.knall || !fein || fein.y + 3 > 262 || bm.t.some(function(e){ return !e.winkel && (e.l < 13.9 || e.r > 196.1 || e.y > 291); })) eng.push(mm + ' ' + (bm.knall || (fein && fein.y.toFixed(1)))); }
  ok('24 Monate: nichts ragt hinaus, die Unterschrift behaelt Platz', !eng.length, eng.join(' | '));

  /* Pruefung 02.10.2026, uebernommen: der Vermerk bleibt einzeilig, die
     Stunden bleiben ganz, Feiertagsarbeit und Zeitausgleich in einer Zeile. */
  ME.events['2026-12-08'] = { t:'zeit', za:6 };
  ME.events['2026-12-09'] = { t:'eigen', s:'full', text:'Schulung Kontaktlinsen und Brillenglaeser beim Lieferanten in Wien', aw:false };
  ME.events['2026-12-10'] = { t:'zeit', za:-1 };
  ME.events['2026-12-11'] = { t:'zeit', za:2 };
  var bd = blatt(ME, 2026, 11);
  ok('Dezember baut sich', !bd.knall, bd.knall);
  var vm = bd.t.filter(function(e){ return Math.abs(e.x - 147.6) < 0.01 && e.y > 87; });
  ok('Jeder Vermerk passt in eine Zeile und beruehrt die Stunden nicht',
     vm.length >= 6 && vm.every(function(e){ var re = bd.t.filter(function(f){ return f.al === 'right' && f.x === 196 && Math.abs(f.y - e.y) < 0.02; })[0]; return e.r <= (re ? re.l - 1.5 : 196.01); }),
     vm.map(function(e){ return e.t + ' ' + e.r.toFixed(1); }).join(' | '));
  ok('Feiertag mit Arbeit: beide Stunden benannt', /\\|6,00\\|/.test(bd.sagt('08.12.')) && bd.sagt('08.12.').indexOf('Mariä Empfängnis · ZA +6,00 h') > 0 && bd.sagt('08.12.').indexOf('8,00 h') > 0, bd.sagt('08.12.'));
  ok('Ein langer Vermerk wird gekuerzt, die Stunden bleiben', bd.sagt('09.12.').indexOf('Schulung Kontaktlinsen') > 0 && bd.sagt('09.12.').indexOf('…') > 0 && bd.sagt('09.12.').indexOf('8,00 h') > 0, bd.sagt('09.12.'));
  ok('Teilweise eingeloest: die Zeiten sind die des Plans, und es steht dabei',
     bd.sagt('10.12.').indexOf('Zeitausgleich eingelöst · Zeiten laut Plan') > 0 && bd.sagt('10.12.').indexOf('1,00 h') > 0, bd.sagt('10.12.'));
  ok('Gesammelt an einem Diensttag: im Text, nicht bei den angerechneten', bd.sagt('11.12.').indexOf('Zeitausgleich +2,00 h · Zeiten laut Plan') > 0
     && !bd.zeile('11.12.').some(function(e){ return e.x === 196; }), bd.sagt('11.12.'));
  ok('Auch mit alldem ergeben die Spalten ihre Summen', [137, 196].every(function(x){ var sp = spalte(bd, x);
     return Math.abs(sp.slice(0, -1).reduce(function(a, e){ return a + zahlAus(e.t); }, 0) - zahlAus(sp[sp.length - 1].t)) < 0.005; }));
  ok('Die Zeile zum Zeitausgleich',
     bd.hat('Zeitausgleich: gesammelt 8,00 h (davon 6,00 h an 1 Feiertag), in der Arbeitszeit enthalten  ·  eingelöst 1,00 h'));
  ok('Das Kleingedruckte sagt, wie Tage zaehlen',
     bd.t.some(function(e){ return e.t.indexOf('Tage je Kalendertag anteilig, ein halber Tag zählt 0,5, auf 0,1 gerundet') === 0; }));
  ['2026-12-08','2026-12-09','2026-12-10','2026-12-11'].forEach(function(k){ delete ME.events[k]; });
  /* Feiertag ohne Plan (Allerheiligen 2026, Sonntag): kein „0,00 h". */
  ME.events['2026-11-01'] = { t:'zeit', za:5 };
  var bn = blatt(ME, 2026, 10);
  ok('Sonntagsfeiertag mit Arbeit: nur die ZA-Stunden', bn.sagt('01.11.').indexOf('Allerheiligen · ZA +5,00 h') > 0 && bn.sagt('01.11.').indexOf('0,00 h') < 0, bn.sagt('01.11.'));
  ok('Und die Zeile nennt ihn', bn.hat('Zeitausgleich: gesammelt 5,00 h (davon 5,00 h an 1 Feiertag), in der Arbeitszeit enthalten'));
  delete ME.events['2026-11-01'];

  /* Unterschrift, Siegel und Einladung. */
  ok('Ohne Unterschrift kein Siegel und kein Vermerk dazu', !bj.bilder.some(function(b){ return b.n === 'siegel'; }) && bj.hat('Unterschrift Dienstnehmer/in'));
  var sigVorher = SIG_BILD, verhVorher = SIG_VERH; SIG_BILD = QR_PNG; SIG_VERH = 0.6;
  var langName = normalize({ id:'t2', vorname:'Maximiliane-Ağnieszka', nachname:'Šarić-Oberhollenzer-Wülfersdorf', dob:'1990-05-04', av:3 });
  var bs = blatt(langName, 2026, 11), sg = bs.bilder.filter(function(b){ return b.n === 'siegel'; })[0], us = bs.bilder.filter(function(b){ return b.n === 'unterschrift'; })[0];
  ok('Mit Unterschrift: Siegel und Datum', !!sg && bs.hat('Unterschrift Dienstnehmer/in  ·  elektronisch unterschrieben am ' + fmtDate(heuteIso()) + ' in der MOJI App'));
  ok('Die Unterschrift ist nicht verzerrt und steht unter dem Kleingedruckten', Math.abs(us.w / us.h - 0.6) < 0.001
     && bs.t.filter(function(e){ return e.y < 265 && !e.winkel; }).every(function(e){ return e.y < us.y; }), JSON.stringify(us));
  var nz = bs.t.filter(function(e){ return Math.abs(e.y - 278.7) < 0.01; })[0];
  ok('Das Siegel sitzt nie auf dem Namen', nz.t.indexOf('Wülfersdorf') > 0 && nz.r < sg.x + 0.5, nz.r.toFixed(1) + ' / ' + sg.x.toFixed(1));
  ok('Ein sehr langer Name bricht oben um, statt gekuerzt zu werden',
     bs.t.filter(function(e){ return e.y > 39 && e.y < 43.5 && e.x === 16; }).map(function(e){ return e.t; }).join('') === 'Maximiliane-Ağnieszka Šarić-Oberhollenzer-Wülfersdorf',
     bs.t.filter(function(e){ return e.y > 39 && e.y < 43.5 && e.x === 16; }).map(function(e){ return e.t; }).join(' / '));
  SIG_BILD = sigVorher; SIG_VERH = verhVorher;
  ok('Der QR-Code steht unten und laesst sich antippen', bj.bilder.some(function(b){ return b.n === 'qr' && b.y > 255 && b.w >= 14; }) && bj.links[0] === 'https://moji-app.at');

  /* Leerer Monat: kein Teilen durch null. */
  var leerP = normalize({ id:'t3', vorname:'A', nachname:'B', dob:'1990-05-04', av:3 });
  Object.keys(leerP.sched.weeks).forEach(function(w){ var wo = leerP.sched.weeks[w]; Object.keys(wo).forEach(function(d){ if(wo[d]){ wo[d].vmOn = false; wo[d].nmOn = false; } }); });
  var bl = blatt(leerP, 2026, 1);
  ok('Ein Monat ohne Dienst baut sich', !bl.knall && bl.hat('0,00') && bl.hat('keine Tage') && !bl.t.some(function(e){ return /NaN|undefined|Infinity/.test(e.t); }), bl.knall);
  ok('Kein Blatt sagt NaN oder undefined', ![bj, bd, bn, bs].some(function(B){ return B.t.some(function(e){ return /NaN|undefined|Infinity/.test(e.t); }); }));

  /* Was die Schrift nicht kennt. */
  ok('Namen aus der Nachbarschaft bleiben, wie sie sind', blattText('Šarić Yıldız Kovács Nuñez Őry Łuć') === 'Šarić Yıldız Kovács Nuñez Őry Łuć');
  ok('Emojis fallen weg, Umbrueche werden Leerzeichen', blattText('Zahnarzt 🦷') === 'Zahnarzt' && blattText('a' + String.fromCharCode(10) + 'b') === 'a b' && blattText(null) === '');
  ok('Seltene Zeichen verlieren ihr Haekchen, fremde Schrift wird sichtbar ersetzt', blattText('Nguyễn') === 'Nguyen' && blattText('Иван') === '????');
  /* Tage je Teil: die Teile ergeben Gesamt. */
  ok('Groesster Rest: 25,75 + 0,25 werden 25,8 + 0,2', pdfZehntel([25.75, 0.25], 26).join(',') === '258,2', pdfZehntel([25.75, 0.25], 26).join(','));
  ok('25,875 + 0,125 werden 25,9 + 0,1', pdfZehntel([25.875, 0.125], 26).join(',') === '259,1');
  ok('Halbe Tage bleiben halbe', pdfZehntel([20.5, 2.5, 1, 3], 27).join(',') === '205,25,10,30');
  ok('Stunden ohne ganzes Zehntel: „unter 0,1 Tag"', pdfTage(0, 0.25) === 'unter 0,1 Tag' && pdfTage(0, 0) === 'keine Tage'
     && pdfTage(1, 8) === '1 Tag' && pdfTage(2.5, 20) === '2,5 Tage');
} else {
  ok('jsPDF fehlt — Seitenpruefungen ausgelassen', false, 'npm i jspdf');
}

/* ── 8 · Die Bausteine ── */
ok('Die Handschrift liegt in der Datei', typeof HAND_TTF === 'string' && HAND_TTF.length > 20000,
   typeof HAND_TTF === 'string' ? HAND_TTF.length : 'fehlt');
ok('Text- und Anzeigeschrift auch', [TEXT_TTF, FETT_TTF].every(function(f){ return typeof f === 'string' && f.length > 20000; }) && BRICO_TTF.length > 5000,
   [TEXT_TTF.length, FETT_TTF.length, BRICO_TTF.length].join());
ok('Die Bilder des Blattes liegen fertig in der Datei', BLATT_BILD.moji.indexOf('data:image/png;base64,') === 0
   && BLATT_BILD.siegel.indexOf('data:image/png;base64,') === 0 && BLATT_BILD.wolken.indexOf('data:image/jpeg;base64,') === 0);
ok('Der QR liegt als PNG in der Datei',
   QR_PNG.indexOf('data:image/png;base64,') === 0 && QR_PNG.length > 500,
   QR_PNG.slice(0, 30) + ' … ' + QR_PNG.length);
ok('Jede Kategorie hat ihre Farbe im Ausdruck',
   ['urlaub','krank','feier','eigen','zeit'].every(function(k){
     return Array.isArray(TYPES[k].pdf) && TYPES[k].pdf.length === 3; }));
ok('Die PDF-Farben sind die der App',
   TYPES.urlaub.pdf.join(',') === '225,160,29' && TYPES.feier.pdf.join(',') === '0,167,203',
   TYPES.urlaub.pdf.join(',') + ' / ' + TYPES.feier.pdf.join(','));

/* ── Unterschreiben vor dem Export ──
   jsdom malt nichts, aber der ganze Ablauf drumherum laesst sich pruefen. */
const pad = document.getElementById('sigpad');
ok('Das Feld liegt in der Kachel', !!pad && pad.parentElement.id === 'ex-card');
ok('Mit einer Leinwand',           !!document.getElementById('sig-canvas'));
ok('Und einer Linie',              !!pad.querySelector('.sig-linie'));
ok('Der grosse Knopf heisst Signieren',
   document.getElementById('sig-ok').textContent.trim() === 'Signieren',
   document.getElementById('sig-ok').textContent.trim());
ok('Er steht bei Kalender und Export',
   document.getElementById('sig-ok').parentElement.id === 'fabbar');

ok('Ueber der Kachel steht, worum es geht',
   document.getElementById('sig-titel').textContent === 'Bestätige deine Zeiten',
   document.getElementById('sig-titel').textContent);
ok('Aber erst beim Unterschreiben', document.getElementById('sig-titel').hidden);

const kopfVor = document.querySelector('#kopf-export .exh').textContent;
EX.year = new Date().getFullYear(); EX.set = new Set([EX.year + '-0']);
sigAuf();
ok('Das Feld geht auf',            pad.classList.contains('da'));
ok('Die App merkt es sich',        document.body.classList.contains('sigmodus'));
ok('Und der Kopf sagt es kurz',
   document.querySelector('#kopf-export .exh').textContent === 'Unterschrift',
   document.querySelector('#kopf-export .exh').textContent);
ok('Signieren geht erst mit Strich', document.getElementById('sig-ok').disabled);
{
  /* Kleines Handy: das Blatt reicht 200 px unter die Oberkante des Knopfs,
     und es faehrt gerade verkleinert herein. */
  const cv = document.getElementById('sig-canvas'), kn = document.getElementById('sig-ok'), px9 = SIG.px;
  Object.defineProperty(pad, 'offsetWidth',  { configurable:true, value:300 });
  Object.defineProperty(pad, 'offsetHeight', { configurable:true, value:440 });
  pad.getBoundingClientRect = () => ({ width:270, height:396, top:0, bottom:396, left:0, right:270 });
  pad.parentElement.getBoundingClientRect = () => ({ width:300, height:440, top:250, bottom:690, left:0, right:300 });
  kn.getBoundingClientRect = () => ({ width:200, height:50, top:490, bottom:540, left:50, right:250 });
  sigMass();
  ok('Die Leinwand misst das Blatt, nicht seine Bewegung', cv.width === Math.round(300 * SIG.px) && cv.height === Math.round(440 * SIG.px), cv.width + ' x ' + cv.height);
  ok('Verdeckt der Knopf das Blatt, ruecken Linie und Neu darueber', pad.style.getPropertyValue('--zu') === '210px', pad.style.getPropertyValue('--zu'));
  kn.getBoundingClientRect = () => ({ width:200, height:50, top:730, bottom:780, left:50, right:250 });
  sigMass();
  ok('Ist Platz genug, bleibt alles, wo es war', pad.style.getPropertyValue('--zu') === '0px');
  delete pad.offsetWidth; delete pad.offsetHeight; delete pad.getBoundingClientRect;
  delete pad.parentElement.getBoundingClientRect; delete kn.getBoundingClientRect;
  sigMass(); sigLeeren();
}
ok('Jetzt steht das Wort da',        !document.getElementById('sig-titel').hidden);
sigZu();
ok('Zumachen raeumt auf',          !pad.classList.contains('da')
   && !document.body.classList.contains('sigmodus')
   && document.getElementById('sig-titel').hidden);
ok('Und der Kopf heisst wieder wie vorher',
   document.querySelector('#kopf-export .exh').textContent === kopfVor && kopfVor === 'Export',
   document.querySelector('#kopf-export .exh').textContent);
/* Ohne Strich gibt es kein Bild — und damit keinen stillen Export. */
ok('Ohne Strich kein Bild',        sigBild() === null);
/* Ein Wechsel der Ansicht beendet das Unterschreiben. */
sigAuf(); go('v-cal');
ok('Die Ansicht zu wechseln beendet es', !document.body.classList.contains('sigmodus'));

/* ── Der Seitentitel in der Kopfleiste (Marco, 25.12.2026) ── */
{
  const kE = document.getElementById('kopf-export'), kF = document.getElementById('kopf-firma'), kK = document.getElementById('kopf-cal');
  const zeigt = () => [!kE.hidden, !kF.hidden, !kK.hidden, document.body.classList.contains('titeloben')].join();
  ok('Alle drei Titel sitzen in der Kopfleiste', !!kE.closest('.topbar') && !!kF.closest('.topbar') && !!kK.closest('.topbar'));
  ok('In den Seiten selbst steht keine Titelzeile mehr', !document.querySelector('.view .exhead'));
  /* Seit 26.12.2026 steht auch im Kalender der Titel: der Monat. */
  ok('Im Kalender steht der Monat statt der Marke', zeigt() === 'false,false,true,true', zeigt());
  ok('Und der Kopf ist dort ohne Flaeche', document.body.classList.contains('kal'));
  go('v-export');
  ok('Auf dem Export steht sein Titel statt der Marke', zeigt() === 'true,false,false,true', zeigt());
  ok('Dort steht der Kopf fest, im Kalender geht er mit', !document.body.classList.contains('kal'));
  ok('Mit der Zahl der Abgaben daneben', document.getElementById('ex-histbtn').parentElement === kE);
  go('v-firma');
  ok('Auf Meine Firma der andere', zeigt() === 'false,true,false,true', zeigt());
  ok('Mit den Bubble Teas daneben', document.getElementById('fi-tee').parentElement === kF);
  go('v-cal');
  ok('Zurueck im Kalender steht wieder der Monat', zeigt() === 'false,false,true,true', zeigt());
  ok('Mit beiden Pfeilen und dem Heute-Knopf', ['cal-prev', 'cal-next', 'cal-today'].every(i => document.getElementById(i).parentElement === kK));
  /* Marco, 26.12.2026: „die oberen Leisten … schauen veraltet aus". Jetzt
     derselbe Kopf wie im Kalender, rechts nur noch Zeichen und Zahl. */
  ok('Neben dem Titel nur Zeichen und Zahl', !kE.querySelector('span') && !kF.querySelector('span') && kF.querySelector('.exh').innerHTML === 'Meine Firma', kF.querySelector('.exh').innerHTML);
  ok('Was die Zahl bedeutet, wird vorgelesen', /Getränkekarte ansehen$/.test(document.getElementById('fi-tee').getAttribute('aria-label')), document.getElementById('fi-tee').getAttribute('aria-label'));
  /* Seit 26.12.2026 rollen diese Seiten in #app: im Fenster stiessen sie an
     beiden Enden hart an, das Menue federte weich nach. */
  const kApp = document.getElementById('app'), flaeche = () => document.body.classList.contains('flaeche');
  const rolle = y => { kApp.scrollTop = y; kApp.dispatchEvent(new Event('scroll')); return document.body.classList.contains('rollt'); };
  ok('Der Kalender rollt nicht in einer eigenen Flaeche', flaeche() === false);
  ok('Export, Meine Firma und Dienstzeiten schon', ['v-export', 'v-firma', 'v-hours'].every(i => { go(i); return flaeche(); }));
  ok('Die Leiste unten liegt ausserhalb und federt nicht mit', !kApp.contains(document.getElementById('tabbar')) && !kApp.contains(document.getElementById('hr-nav')));
  go('v-export');
  ok('Oben auf der Seite ist der Titel gross', rolle(0) === false && rolle(12) === false);
  ok('Gerollt zieht sich der Kopf zusammen', rolle(13) === true);
  ok('Und wieder oben geht er auf', rolle(0) === false);
  rolle(300); go('v-firma');
  ok('Eine neue Seite faengt oben an, mit grossem Titel', kApp.scrollTop === 0 && !document.body.classList.contains('rollt'), kApp.scrollTop);
  rolle(300);
  let hinauf = null; const altTo = kApp.scrollTo; kApp.scrollTo = o => { hinauf = o; };
  go('v-firma');
  ok('Noch einmal getippt rollt sie weich hinauf', !!hinauf && hinauf.top === 0 && hinauf.behavior === 'smooth' && kApp.scrollTop === 300, JSON.stringify(hinauf));
  kApp.scrollTo = altTo; go('v-cal');
  ok('Zurueck im Kalender ist nichts verschoben', kApp.scrollTop === 0 && !flaeche());
}

/* ── Die Buehne: MOJIs Kugel schreibt das Blatt ──
   Neu seit 25.12.2026. Vorher eine Lichtspur mit Prozentzahl. */
SIG_BILD = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const DEZ = [{ y:2026, m:11 }];
const ov = exOverlay(DEZ);
ok('Die Buehne liegt ueber dem ganzen Schirm', ov.el.parentElement === document.body);
ok('Auf den Farbwolken der App', !!ov.el.querySelector('.exd-grund .bg .blob'));
ok('In der Mitte steht ein Blatt', !!ov.el.querySelector('.exstapel .exblatt.vorn'));
ok('Bei einem Monat ohne Blaetter dahinter', !ov.el.querySelector('.exblatt.h1'));
ok('MOJI schaut darueber, als gezeichnete Figur', !!ov.el.querySelector('.exmoji .mj svg'));
ok('Zwei Kopfzeilen und sechs Tage', ov.el.querySelectorAll('.exblatt .exz').length === 8);
ok('Je Tag Datum, Zeiten und Stunden', ov.el.querySelectorAll('.exblatt .exz:not(.k):not(.k2) b').length === 18);
ok('Eine Kugel, die schreibt und siegelt', ov.el.querySelectorAll('.exstapel > .exkugel').length === 1 && !!ov.el.querySelector('.exkugel svg path'));
ok('Die eigene Unterschrift steht darauf', ov.el.querySelector('#ex-sig').getAttribute('src') === SIG_BILD);
ok('Der Text nennt den Monat', document.getElementById('ex-ov-t').textContent === 'Dein Dezember entsteht',
   document.getElementById('ex-ov-t').textContent);
ok('Keine Prozentzahl mehr', !ov.el.textContent.includes('%') && !ov.el.querySelector('.exspur'));
ok('Vorleseprogramme erfahren davon', ov.el.getAttribute('role') === 'dialog' && document.getElementById('ex-ov-t').getAttribute('role') === 'status');
ok('Waehrenddessen ist noch nichts fertig', !ov.el.classList.contains('fertig'));
ov.finish('Dein Dezember ist fertig', 'Tipp aufs Blatt');
ok('Fertig: unterschrieben und gesiegelt', ov.el.classList.contains('fertig'));
ov.stop(); ov.el.remove();
/* Mehrere Monate: der Stapel dahinter, hoechstens zwei Blaetter. */
SIG_BILD = null;
const ov3 = exOverlay([0,1,2,3,4].map(m => ({ y:2026, m:m })));
ok('Bei mehreren Monaten liegen Blaetter dahinter',
   ov3.el.querySelectorAll('.exblatt.h1, .exblatt.h2').length === 2);
ok('Und der Text zaehlt sie', document.getElementById('ex-ov-t').textContent === 'Deine 5 Monate entstehen');
ok('Ohne Unterschrift kein leeres Bild', !ov3.el.querySelector('#ex-sig'));
ov3.finish('x', 'y'); ov3.stop(); ov3.el.remove();

/* Die Bahn der Kugel: rechnet sich ohne Schirm. */
{
  const zz = [0,1,2,3,4,5,6,7].map(i => ({ x:20, y:20 + i * 22, w:i < 2 ? 100 : 170 }));
  const b = exBahn(zz, { x:20, y:270 }, { x:105, y:150 }, null);
  ok('Die Bahn laeuft nur vorwaerts', b.every((k, i) => !i || k.t > b[i - 1].t));
  ok('Nirgends eine kaputte Zahl', b.every(k => [k.t, k.x, k.y, k.s, k.dreh].every(Number.isFinite)));
  ok('Sie beginnt als Punkt in der Mitte', b[0].x === 105 && b[0].y === 150 && b[0].s === 0);
  const l = b[b.length - 1];
  ok('Und endet, wo die Unterschrift beginnt', l.x === 20 && Math.abs(l.y - 270) < 8);
  ok('Genau dann, wenn EX_SCHREIBT um ist', l.t === EX_SCHREIBT, l.t + ' / ' + EX_SCHREIBT);
  ok('Vom gefalteten Unterschriftenblatt kommt sie von dort', exBahn(zz, { x:20, y:270 }, { x:105, y:150 }, { x:7, y:9 })[0].x === 7);
  ok('Der Export haelt niemanden laenger auf als frueher', EX_SCHREIBT < 3600, EX_SCHREIBT);
}

/* Das Blatt fuehrt zum Dokument: am Ende laesst es sich antippen. */
const ov6 = exOverlay(DEZ);
ok('Waehrend geschrieben wird, ist das Blatt kein Knopf', !ov6.el.classList.contains('tippbar')
   && !ov6.el.querySelector('.exstapel').getAttribute('role'));
window.__w6 = 0;
ov6.wahl(() => { window.__w6++; return Promise.resolve(); });
const st6 = ov6.el.querySelector('.exstapel');
ok('Am Ende ist das Blatt antippbar', ov6.el.classList.contains('tippbar') && st6.getAttribute('role') === 'button');
ok('Auch fuer Vorleseprogramme und Tastatur', st6.getAttribute('aria-label') === 'PDF ansehen' && st6.getAttribute('tabindex') === '0');
st6.click();
setTimeout(() => { window.__w6Tipp = window.__w6; ov6.stop(); ov6.el.remove(); }, 30);

/* ── Post ans Buero, seit 25.12.2026 ──
   Ohne eingetragenes Buero gibt es den Knopf nicht. Fuer den Rest gilt
   „weniger Bewegung", damit die Ablaeufe hier keine Zeit brauchen. */
ok('Ohne Buero kein Sende-Knopf', !ov6.el.querySelector('#ex-senden'));
ok('Dann ist Teilen der grosse Knopf', ov6.el.querySelector('#ex-teilen').classList.contains('btn-p')
   && ov6.el.querySelector('#ex-teilen').textContent === 'PDF teilen');
const echtMM = window.matchMedia;
window.matchMedia = q => ({ matches:/reduce/.test(q), addEventListener(){}, addListener(){} });
window.__post = { rufe:0, ablehnen:null };
const FRIST_ECHT = EX_FRIST;
EX_FRIST = 1500;
const brief9 = () => ({ name:'Ada', betreff:'Arbeitszeit Dezember 2026', datei:'x.pdf', text:bueroText('Ada', DEZ, 'Mia <b>Sommer</b>'),
  senden:() => { window.__post.rufe++; return window.__post.ablehnen ? Promise.reject(window.__post.ablehnen) : Promise.resolve(); } });
const ov9 = exOverlay(DEZ);
ov9.finish('Dein Dezember ist fertig', 'Tipp aufs Blatt');
document.getElementById('ex-ov-t').textContent = 'Dein Dezember ist fertig';
ov9.wahl(() => Promise.resolve(), null, brief9()).then(() => { window.__post.zu = true; });
const q9 = s => ov9.el.querySelector(s), sicht9 = w => !q9('.exwahl[data-w="' + w + '"]').hidden;
ok('Mit Buero: an wen es geht, steht auf dem Knopf', q9('#ex-senden').textContent === 'An Ada senden' && q9('#ex-senden').classList.contains('btn-p'));
ok('Teilen bleibt, tritt aber zurueck', q9('#ex-teilen').textContent === 'Teilen' && q9('#ex-teilen').classList.contains('btn-out'));
q9('#ex-senden').click();
ok('Erst sieht man den Brief', !q9('.exbrief').hidden && sicht9('brief') && window.__post.rufe === 0);
/* Seit 25.12.2026 (Marco): nichts mehr zu bestaetigen. Der Brief geht von
   selbst, sobald der Balken voll ist — bis dahin gibt es nur Abbrechen. */
ok('Bestaetigen muss man nichts mehr', !q9('#ex-ab') && !q9('#ex-zurueck')
   && document.getElementById('ex-ov-t').textContent === 'Geht gleich an Ada');
ok('Darunter der Balken und ein Knopf zum Abbrechen', !!q9('.exwahl[data-w="brief"] .exfrist i') && q9('.exwahl[data-w="brief"]').querySelectorAll('button').length === 1
   && q9('#ex-halt').textContent === 'Abbrechen');
ok('Der Balken faengt leer an', q9('.exfrist i').style.transform === 'scaleX(0.0000)', q9('.exfrist i').style.transform);
ok('Es bleibt Zeit zum Lesen und Abbrechen', FRIST_ECHT >= 4000 && FRIST_ECHT <= 7000, FRIST_ECHT);
ok('Mit Empfaenger, Betreff, Text und Anhang', q9('.exbr-kopf b').textContent === 'An Ada' && q9('.exbr-kopf small').textContent === 'Arbeitszeit Dezember 2026'
   && q9('.exbrief p').textContent === 'Hallo Ada,' && q9('.exbr-pdf span').textContent === 'x.pdf');
ok('Der Name wird Text, nie HTML', !q9('.exbrief p b') && q9('.exbrief').textContent.includes('Mia <b>Sommer</b>'));
ok('Das Blatt laesst sich dabei nicht antippen', !ov9.el.classList.contains('tippbar'));
q9('#ex-halt').click();
ok('Der zweite Tipp eines Doppeltipps bricht nicht ab', sicht9('brief') && !q9('.exbrief').hidden);
/* Auf das Ereignis warten, nicht auf die Uhr: unter Last laufen die
   Zeitgeber spaeter, und feste Pausen liessen die Pruefung wackeln. */
const bisDahin = async wann => { for(let i = 0; i < 1500 && !wann(); i++) await wait(10); };
const titel9 = () => document.getElementById('ex-ov-t') && document.getElementById('ex-ov-t').textContent;
(async () => {
  await bisDahin(() => { const s = q9('.exfrist i').style.transform; return parseFloat(s.slice(7)) > .3; });
  ok('Der Balken laeuft, gesendet ist noch nichts', parseFloat(q9('.exfrist i').style.transform.slice(7)) > .3 && window.__post.rufe === 0,
     q9('.exfrist i').style.transform);
  q9('#ex-halt').click();
  ok('Abbrechen fuehrt zum fertigen Blatt', q9('.exbrief').hidden && sicht9('fertig') && ov9.el.classList.contains('tippbar')
     && titel9() === 'Dein Dezember ist fertig' && document.getElementById('ex-ov-s').textContent === 'Es wurde nichts gesendet.');
  const steht = q9('.exfrist i').style.transform;
  await wait(120);
  ok('Danach laeuft nichts weiter und es geht nichts hinaus', q9('.exfrist i').style.transform === steht && window.__post.rufe === 0);
  EX_FRIST = 60;
  window.__post.ablehnen = Object.assign(new Error('netz'), { satz:'Keine Verbindung.' });
  q9('#ex-senden').click(); q9('#ex-senden').click();
  await bisDahin(() => window.__post.rufe > 0);
  ok('Ist der Balken voll, geht der Brief von selbst', window.__post.rufe === 1 && !sicht9('brief'), window.__post.rufe);
  await bisDahin(() => titel9() === 'Das hat nicht geklappt');
  ok('Doppelt tippen schickt einmal', window.__post.rufe === 1, window.__post.rufe);
  ok('Scheitert es, sagt MOJI warum und das Blatt ist wieder da', titel9() === 'Das hat nicht geklappt'
     && document.getElementById('ex-ov-s').textContent === 'Keine Verbindung.' && sicht9('fertig') && !ov9.el.classList.contains('post'));
  ok('Ohne Siegelrest auf dem Blatt', q9('.petschaft').style.transform === '');
  window.__post.ablehnen = null;
  q9('#ex-senden').click();
  await bisDahin(() => ov9.el.classList.contains('da'));
  ok('Dann geht es doch', window.__post.rufe === 2 && titel9() === 'Ada hat Post!');
  ok('Danach gibt es nur noch Fertig', sicht9('da') && !sicht9('fertig') && !sicht9('brief'));
  ok('Und es bleibt offen, bis man tippt', !window.__post.zu);
  q9('#ex-zu').click();
  await bisDahin(() => window.__post.zu);
  ok('Fertig schliesst die Buehne', window.__post.zu === true);
  ov9.stop(); ov9.el.remove();
  EX_FRIST = FRIST_ECHT;
  window.__postFertig = true;
})();
window.matchMedia = echtMM;
/* Kann das Geraet nicht teilen, gibt es dort Speichern. */
const ov10 = exOverlay(DEZ);
let gesichert = 0;
ov10.wahl(null, null, brief9(), () => { gesichert++; });
ov10.el.querySelector('#ex-teilen').click();
ok('Ohne Teilen heisst der Knopf Speichern', ov10.el.querySelector('#ex-teilen').textContent === 'Speichern' && gesichert === 1);
ov10.stop(); ov10.el.remove();

/* Der Aufruf selbst, mit nachgestelltem Server. */
(async () => {
  const alt = { sb:sb, an:CLOUD_ON, uid:UID };
  const L = [], echtSave = save; let antwort = { data:{ ok:true } }, name = { data:' Ada ' };
  try{
    CLOUD_ON = true; UID = 'U'; ME = normalize({ id:'b', vorname:'Mia', nachname:'Sommer', buero:'krumm' }); save = () => {};
    sb = { rpc:async n => { L.push(n); return name; }, functions:{ invoke:async (n, o) => { L.push([n, o]); return antwort; } } };
    ok('Ein krummes Versandbuch wird ein leeres', JSON.stringify(ME.buero) === '{}');
    ok('Die App holt den Vornamen', await bueroHolen() === 'Ada' && L[0] === 'buero_name');
    name = { error:{ message:'weg' } };
    ok('Ohne Netz bleibt der bekannte', await bueroHolen() === 'Ada');
    name = { data:null };
    ok('Ist keiner eingetragen, gibt es keinen', await bueroHolen() === null);
    await bueroSenden(new Blob(['%PDF-1.3'], { type:'application/pdf' }), [{ y:2026, m:0 }, { y:2026, m:11 }], 'K');
    const f = L[L.length - 1][1].body;
    ok('Hinaus gehen PDF, Monate und Kennung — sonst nichts', L[L.length - 1][0] === 'buero-post' && f.get('monate') === '2026-01,2026-12'
       && f.get('sendung') === 'K' && f.get('pdf').size === 8 && Array.from(f.keys()).length === 3);
    const scheitert = async a => { antwort = a; try{ await bueroSenden(new Blob(['x']), DEZ, 'K'); return null; }catch(e){ return e; } };
    ok('Zu oft: eigener Satz', /Für heute/.test((await scheitert({ error:{ name:'FunctionsHttpError', context:{ json:async () => ({ fehler:'zu_oft' }) } } })).satz));
    ok('Kein Netz: eigener Satz', /Keine Verbindung/.test((await scheitert({ error:{ name:'FunctionsFetchError', context:{} } })).satz));
    ok('Alles andere: der allgemeine', (await scheitert({ error:{ name:'FunctionsHttpError', context:{ json:async () => { throw 1; } } } })).satz === undefined);
    ME = normalize({ id:'b', vorname:'Mia', nachname:'Sommer' });   /* das Skript davor hat ME inzwischen geleert */
    bueroVermerken([{ y:2026, m:11 }]);
    ok('Der Monat merkt sich, dass er im Buero ist', ME.buero['2026-11'] > 0);
    ME = null;
    ok('Die Kennung hat die Form, die der Server verlangt', new RegExp('^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$').test(bueroKennung()), bueroKennung());
    CLOUD_ON = false;
    ok('Abgemeldet gibt es kein Buero', await bueroHolen() === null);
  }catch(e){ ok('Der Versand laeuft durch', false, e.stack); }
  sb = alt.sb; CLOUD_ON = alt.an; UID = alt.uid; save = echtSave; BUERO = null;
})();

/* Seit 27.09.2026: der Tipp aufs Blatt oeffnet das PDF in einem neuen Tab. */
const echtOpen = window.open;
let geoeffnet = [];
window.open = function(u, z){ geoeffnet.push([u, z]); return {}; };
ok('Das PDF geht in einem neuen Tab auf', pdfImTab('blob:https://moji-app.at/x') === true
   && geoeffnet.length === 1 && geoeffnet[0][0] === 'blob:https://moji-app.at/x' && geoeffnet[0][1] === '_blank');
ok('Ohne Adresse kein Tab', pdfImTab(null) === false && geoeffnet.length === 1);
Object.defineProperty(navigator, 'standalone', { value:true, configurable:true });
ok('Als App vom Homebildschirm kein Tab-Versuch', pdfImTab('blob:https://moji-app.at/x') === false && geoeffnet.length === 1);
ok('Dort zeigt MOJI das PDF selbst', pdfSelbst() === true);
/* Seit 25.12.2026 (Marco): der Tipp aufs Blatt und „Teilen" machten vom
   Homebildschirm dasselbe. Jetzt geht dort MOJIs eigene Ansicht auf. */
window.pdfjsLib = { GlobalWorkerOptions:{}, getDocument: function(){ return { promise: new Promise(function(){}) }; } };
const dateiH = new Blob(['%PDF-1.4 x'], { type:'application/pdf' });
_pdfAdresse = 'blob:https://moji-app.at/x';
ok('Vom Homebildschirm geht die eigene Ansicht auf, kein Tab', pdfAnsehen(dateiH, 'H.pdf', dateiH, {}) === true
   && !!document.querySelector('.pdfv') && geoeffnet.length === 1);
ok('Am iPhone mit Teilen, ohne den Download, der die App verlaesst', !!document.querySelector('.pdfv [data-pdfv="teilen"]')
   && !document.querySelector('.pdfv [data-pdfv="speichern"]'));
pdfvZu(true);
ok('Kann das Geraet nicht teilen, bleibt Speichern', pdfAnsehen(dateiH, 'H.pdf', null, {}) === true && !!document.querySelector('.pdfv [data-pdfv="speichern"]'));
pdfvZu(true);
delete navigator.standalone;
_pdfAdresse = 'blob:https://moji-app.at/x';
ok('In Safari bleibt es beim Tab', pdfSelbst() === false && pdfAnsehen(dateiH, 'S.pdf', dateiH, {}) === true
   && geoeffnet.length === 2 && !document.querySelector('.pdfv'));
window.open = function(){ return null; };
ok('Blockt der Browser den Tab, meldet es das', pdfImTab('blob:https://moji-app.at/x') === false);
ok('Und MOJI zeigt es selbst, statt das Teilen-Blatt zu oeffnen', pdfAnsehen(dateiH, 'B.pdf', dateiH, {}) === true && !!document.querySelector('.pdfv'));
pdfvZu(true);
delete window.pdfjsLib;
window.open = echtOpen;
/* Seit 14.10.2026: auf Android wird das PDF gespeichert statt im Tab
   geoeffnet — Chrome zeigte die blob-Adresse dort nicht an. */
ok('Am iPhone/Rechner kein Android', !istAndroid());
const uaEcht = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(navigator), 'userAgent');
Object.defineProperty(navigator, 'userAgent', { value:'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 Chrome/129.0 Mobile Safari/537.36', configurable:true });
ok('Android wird erkannt', istAndroid());
let geklickt = null;
const klickEcht = window.HTMLAnchorElement.prototype.click;
window.HTMLAnchorElement.prototype.click = function(){ geklickt = { href:this.getAttribute('href'), download:this.getAttribute('download'), drin:document.body.contains(this) }; };
ok('Speichern: ein Download-Link', pdfSpeichern('blob:https://moji-app.at/x', 'Arbeitsaufzeichnung_X_2026-09.pdf') === true);
ok('Ueber einen Download-Link mit Dateinamen', geklickt && geklickt.href === 'blob:https://moji-app.at/x'
   && geklickt.download === 'Arbeitsaufzeichnung_X_2026-09.pdf' && geklickt.drin, JSON.stringify(geklickt));
ok('Der Link bleibt nicht liegen', !document.querySelector('a[download="Arbeitsaufzeichnung_X_2026-09.pdf"]'));
ok('Und die Meldung sagt, wo es liegt', document.getElementById('toast-t').textContent.indexOf('PDF gespeichert') === 0);
ok('Ohne Adresse nichts', pdfSpeichern(null, 'x.pdf') === false);
const ovA = exOverlay(DEZ);
/* Ohne Teilen: der Knopf faellt weg, der Tipp aufs Blatt oeffnet trotzdem. */
window.__wA = 0;
ovA.wahl(null, () => { window.__wA++; return true; });
ok('Ohne Teilen kein Teilen-Knopf', ovA.el.querySelector('#ex-teilen').hidden === true);
ok('Und er ist wirklich weg (CSS ueberstimmt [hidden] nicht)', document.documentElement.innerHTML.indexOf('.exwahl > [hidden]{display:none!important}') >= 0);
ovA.el.querySelector('.exstapel').click();
ok('Der Tipp aufs Blatt oeffnet trotzdem', window.__wA === 1);
ovA.stop(); ovA.el.remove();
/* Seit 14.10.2026 (zweiter Anlauf): MOJI zeigt das PDF auf Android selbst. */
window.pdfjsLib = { GlobalWorkerOptions:{}, getDocument: function(){ return { promise: Promise.resolve({ numPages: 2,
  getPage: function(n){ return Promise.resolve({ getViewport: function(o){ return { width: 595 * o.scale, height: 842 * o.scale }; },
    render: function(){ return { promise: Promise.resolve() }; } }); } }) }; } };
const blobA = new Blob(['%PDF-1.4 x'], { type:'application/pdf' });
const pushVor = history.length;
ok('pdfZeigen geht auf', pdfZeigen(blobA, 'Arbeitsaufzeichnung_X_2026-09.pdf', null, { clientX: 120, clientY: 300 }) === true);
const pv = document.querySelector('.pdfv');
ok('Eine Ansicht mit Namen, Schliessen und Speichern', !!pv && pv.querySelector('.pdfv-name').textContent === 'Arbeitsaufzeichnung_X_2026-09.pdf'
   && !!pv.querySelector('[data-pdfv="zu"]') && !!pv.querySelector('[data-pdfv="speichern"]'));
ok('Ohne Datei zum Teilen kein Teilen-Knopf', !pv.querySelector('[data-pdfv="teilen"]'));
ok('Sie geht von der Stelle des Tipps auf', pv.style.transformOrigin.indexOf('120px') === 0, pv.style.transformOrigin);
ok('Zurueck am Handy ist vorbereitet', history.state && history.state.pdfv === 1);
pv.querySelector('[data-pdfv="zoom"]').click();
ok('Die Lupe vergroessert', pv.classList.contains('gross') && pv.querySelector('[data-pdfv="zoom"]').getAttribute('aria-pressed') === 'true');
ok('Auf Android gibt es Speichern, auch wenn Teilen geht', (() => { pdfZeigen(blobA, 'A.pdf', blobA, {}); const g = !!document.querySelector('.pdfv [data-pdfv="speichern"]') && !!document.querySelector('.pdfv [data-pdfv="teilen"]'); return g; })());
pdfvZu(true);
pdfZeigen(blobA, 'Arbeitsaufzeichnung_X_2026-09.pdf', null, { clientX: 120, clientY: 300 });
window.__pv = document.querySelector('.pdfv');
setTimeout(function(){
  ok('Zwei Seiten gezeichnet', window.__pv.querySelectorAll('canvas.pdfv-seite').length === 2,
     window.__pv.querySelectorAll('canvas.pdfv-seite').length);
  { const s = window.__pv.querySelector('canvas.pdfv-seite'), an = () => window.__pv.classList.contains('gross');
    s.click(); const auf = an(); s.click();
    ok('Ein Tipp auf die Seite vergroessert, der naechste geht zurueck', auf && !an()); }
  window.dispatchEvent(new window.PopStateEvent('popstate', { state:null }));
  ok('Zurueck schliesst die Ansicht', !_pdfv && window.__pv.classList.contains('weg'));
  delete window.pdfjsLib;
}, 60);
window.HTMLAnchorElement.prototype.click = klickEcht;
if(uaEcht) delete navigator.userAgent; else delete navigator.userAgent;
ok('Danach wieder kein Android', !istAndroid());
window.open = echtOpen;
const ov7 = exOverlay(DEZ);
window.__w7 = { teilen:0, ansehen:0 };
ov7.wahl(() => { window.__w7.teilen++; return Promise.resolve(); }, () => { window.__w7.ansehen++; return true; });
ov7.el.querySelector('.exstapel').click();
ok('Geht der Tab auf, bleibt das Teilen-Blatt zu', window.__w7.ansehen === 1 && window.__w7.teilen === 0,
   JSON.stringify(window.__w7));
ok('Und die Buehne bleibt fuer die Rueckkehr stehen', document.body.contains(ov7.el));
ov7.stop(); ov7.el.remove();
const ov8 = exOverlay(DEZ);
window.__w8 = { teilen:0, ansehen:0 };
ov8.wahl(() => { window.__w8.teilen++; return Promise.resolve(); }, () => { window.__w8.ansehen++; return false; });
ov8.el.querySelector('.exstapel').click();
ok('Geht er nicht auf, uebernimmt das Teilen-Blatt', window.__w8.ansehen === 1 && window.__w8.teilen === 1,
   JSON.stringify(window.__w8));
ov8.stop(); ov8.el.remove();

/* ── Am Ende: teilen oder fertig, seit 27.09.2026 ──
   Vorher wurde das PDF als blob-Adresse im selben Tab geoeffnet — nach
   einem Neuladen stand dort "WebKitBlobResource-Fehler 1". */
ok('Ohne Teilen-Funktion bleibt es beim Oeffnen', pdfDatei({ output(){ return new Blob(['x']); } }, 'x.pdf') === null);
const ov4 = exOverlay(DEZ);
ok('Die Knoepfe warten versteckt', ov4.el.querySelector('.exwahl').hidden);
window.__w4 = 'offen';
ov4.wahl(() => Promise.reject(Object.assign(new Error('abgebrochen'), { name:'AbortError' })))
   .then(() => { window.__w4 = 'zu'; });
ok('Am Ende stehen Teilen und Fertig', !ov4.el.querySelector('.exwahl').hidden
   && ov4.el.querySelector('#ex-teilen').textContent.indexOf('PDF teilen') > -1
   && ov4.el.querySelector('#ex-fertig').textContent === 'Fertig');
ov4.el.querySelector('#ex-teilen').click();
const ov5 = exOverlay(DEZ);
window.__w5 = 'offen';
ov5.wahl(() => Promise.resolve()).then(() => { window.__w5 = 'zu'; });
ov5.el.querySelector('#ex-teilen').click();
setTimeout(() => {
  window.__w4NachAbbruch = window.__w4;
  ov4.el.querySelector('#ex-fertig').click();
  setTimeout(() => { window.__w4NachFertig = window.__w4; ov4.stop(); ov4.el.remove(); ov5.stop(); ov5.el.remove(); }, 30);
}, 30);
ME = null;
window.__FERTIG = true;
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

const beginn = Date.now();
setTimeout(function auswerten(){
  if(!dom.window.__postFertig && Date.now() - beginn < 9000){ setTimeout(auswerten, 50); return; }
  const E = dom.window.__E || [];
  /* Die Rueckkehr vom PDF. */
  const rw = rueck.window;
  E.push({ n:'Mit frischem Vermerk gilt der Start als Rueckkehr vom PDF', ok: rw.eval('ZURUECK_VOM_PDF') === true, z:'' });
  E.push({ n:'Der Vermerk gilt nur fuer diesen einen Start', ok: rw.localStorage.getItem('moji.pdf.zurueck') === null, z:'' });
  rw.eval("ME = normalize({ id:'r', vorname:'Anna', nachname:'Muster', dob:'1994-03-14' }); enterApp();");
  E.push({ n:'Und die App steht wieder auf der Exportseite', ok: rw.document.querySelector('#v-export').classList.contains('on'), z:'' });
  rw.eval("enterApp();");
  E.push({ n:'Ein spaeteres Anmelden landet wieder im Kalender', ok: rw.document.querySelector('#v-cal').classList.contains('on'), z:'' });
  E.push({ n:'Ein alter Vermerk zaehlt nicht mehr', ok: alt.window.eval('ZURUECK_VOM_PDF') === false, z:'' });
  E.push({ n:'Wird aber trotzdem weggeraeumt', ok: alt.window.localStorage.getItem('moji.pdf.zurueck') === null, z:'' });
  E.push({ n:'Ohne Vermerk ist es ein normaler Start', ok: dom.window.eval('ZURUECK_VOM_PDF') === false, z:'' });
  E.push({ n:'Abbrechen des Teilen-Blatts laesst die Buehne stehen', ok: dom.window.__w4NachAbbruch === 'offen', z: dom.window.__w4NachAbbruch });
  E.push({ n:'Fertig schliesst sie', ok: dom.window.__w4NachFertig === 'zu', z: dom.window.__w4NachFertig });
  E.push({ n:'Geteilt schliesst sie auch', ok: dom.window.__w5 === 'zu', z: dom.window.__w5 });
  E.push({ n:'Ein Tipp aufs Blatt fuehrt zum Dokument', ok: dom.window.__w6Tipp === 1, z: dom.window.__w6Tipp });
  /* Regeln, die jsdom nicht rechnet — aber dastehen muessen. */
  [['Abgegeben faerbt nur, wenn nicht gewaehlt', /\.mgrid \.chip\.fertig:not\(\.on\)\{/],
   ['Der Haken liegt in der Ecke der Kachel', /\.mgrid \.chip \.exhaken\{/],
   ['Und traegt einen Ring, damit er auch auf Violett steht', /\.mgrid \.chip \.exhaken\{[^}]*box-shadow:0 0 0 2px var\(--siegel-ring\)/],
   ['PDF und kleines Blatt nehmen dieselben Bloecke', (roh.match(/= blattBloecke\(/g) || []).length === 2],
   ['Beim Unterschreiben liegt das Papier ueber dem kleinen Blatt', /\.exv-stapel\{position:relative;z-index:2;isolation:isolate/.test(roh) && /\.sigpad\{position:absolute;inset:0;z-index:4/.test(roh)],
   ['Der Zusatz unter dem Titel bleibt eine Zeile, sonst springt das Raster', /\.exv-note\{[^}]*white-space:nowrap/],
   ['Verlaufszeile steht untereinander', /\.exh-t b\{display:block/],
   /* Nur echter Code zaehlt — der Kommentar, der den alten Stand
      erklaert, enthaelt den Ausdruck absichtlich. */
   /* Gemeint ist die ALTE sigImage()-Leinwand, die den getippten Namen
      in einer Zufallsschrift des Geraets abmalte. Seit 14.09.2026 wird
      wieder auf einer Leinwand unterschrieben — aber von Hand. */
   ['Kein abgemalter Name mehr', !/function sigImage/.test(roh)],
   ['Und die Wortmarke nicht mehr aus logoBlack', !/function logoBlack/.test(roh)],
   ['Kein UTC-Datum mehr fuer Ortszeit-Anzeigen',
    !/(?<!Hier stand )new Date\([^)]*\)\.toISOString\(\)\.slice\(0,10\)/.test(roh)],
   /* Seit 14.09.2026 wird vor jedem Export unterschrieben. */
   ['Der Knopf fuehrt zum Unterschreiben', /\$\('#ex-go'\)\.addEventListener\('click', sigAuf\)/.test(roh)],
   ['Die Unterschrift steht im PDF', /doc\.addImage\(SIG_BILD, 'PNG'/.test(roh)],
   ['Wo es geht, kommt das PDF ueber das Teilen-Blatt',
    /const datei = pdfDatei\(doc, name\);[\s\S]{0,320}if\(datei \|\| android \|\| post\)\{[\s\S]{0,600}await ov\.wahl\(datei \? \(\) => navigator\.share\(\{ files:\[datei\], title:name \}\) : null,/.test(roh)],
   ['Der Monat zaehlt auch dort erst mit der fertigen Datei',
    /if\(datei \|\| android \|\| post\)\{[\s\S]{0,120}merkeExporte\(list\);/.test(roh)],
   ['Vor dem Oeffnen des PDFs merkt sich die App die Rueckkehr', /pdfVermerken\(\);\s*\n\s*doc\.save\(name\);/.test(roh)],
   ['Zurueck vom PDF: kein Vorspann', /if\(FASSUNG_NEU \|\| ZURUECK_VOM_PDF\) vorspannUeberspringen\(\);/.test(roh)],
   ['Und kein Gruss', /afterLogin\(session, !FASSUNG_NEU && !ZURUECK_VOM_PDF\)/.test(roh)],
   ['Bleibt die Seite stehen, geht der Vermerk beim Wiedersehen', /const zurueck = \(\) => \{\s*\n\s*if\(document\.visibilityState !== 'visible'\) return;/.test(roh)],
   ['Mit dem Vermerk darunter',
    /elektronisch unterschrieben am ' \+ fmtDate\(heuteIso\(\)\) \+ ' in der MOJI App'/.test(roh)],
   ['Sie wird nicht aufgehoben', /\n  SIG_BILD = null;\n  _busy = false/.test(roh)],
   ['Und nicht verzerrt', /if\(hoch > maxH\)\{ hoch = maxH; bre = hoch \* \(SIG_VERH \|\| 3\.4\); \}/.test(roh)],
   /* Die Leiste war 86 mm lang und die Unterschrift bis 15 mm hoch —
      das sah nach Formularfeld aus, nicht nach Unterschrift. */
   /* Seit 02.10.2026 kann unter den Summen eine dritte Zeile stehen
      (Zeitausgleich) — die Hoehe rechnet ab der letzten. */
   ['Die Unterschrift nutzt die Hoehe',
    /const maxH = clamp\(uy - fy - 1, 9, 16\);/.test(roh)
    && /if\(zaZeile\)\{ fy \+= 3; text\(zaZeile, L, fy\); \}/.test(roh)],
   /* Eine hohe, schmale Unterschrift kann nur so breit werden, wie die
      Hoehe es zulaesst — auf einer festen Linie sah sie verloren aus. */
   ['Die Leiste richtet sich nach der Unterschrift',
    /sw = Math\.max\(clamp\(bre \+ 14, 52, 74\), nb \+ 5\);/.test(roh)],
   ['Ohne Bild bleibt sie fest',        /let sw = 62;/.test(roh)],
   /* Am rechten Blattrand gehoerte der Vermerk zu nichts. */
   ['Der Vermerk steht unter der Leiste',
    /' in der MOJI App' : ''\), L, uy \+ 7\.6\);/.test(roh)],
   ['Und nicht mehr rechts aussen',
    !/in der MOJI App' : ''\), R,/.test(roh)],
   ['Das Blatt blendet im Dunkeln nicht',
    /:root\[data-theme="dark"\] \.sigpad\{background:#ded9e6/.test(roh)],
   ['Mit Titel weichen Marke und Abstandhalter',
    roh.includes('.exhead[hidden],body.titeloben .brand,body.titeloben .topbar .spacer{display:none}')],
   ['Alle drei Titel teilen sich eine Form und eine Hoehe',
    /\n\.kk-t,\.exh\{[^}]*font-size:min\(28px,6\.8vw\)/.test(roh) && /\n\.exhead\{[^}]*height:44px/.test(roh) && !/\.exhead\.kkopf\{[^}]*height/.test(roh)],
   ['Beim Rollen kommt eine deckende Flaeche dahinter, ohne Weichzeichner',
    /body\.titeloben \.topbar::before\{[^}]*background:rgb\(var\(--s-hoch\)\);[^}]*opacity:0/.test(roh)
    && roh.includes('body.titeloben.rollt:not(.kal) .topbar::before{opacity:1}')],
   ['Die eigene Flaeche federt fuer sich, wie das Profilmenue',
    /body\.flaeche #app\{position:fixed;inset:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;/.test(roh)],
   ['Der Leerraum darueber rollt mit, 4 px bleiben',
    /body\.titeloben \.topbar\{[^}]*top:calc\(4px - var\(--kw\)\)/.test(roh)],
   ['Das Wort darueber traegt die Markenfarbe',
    /\.sig-titel\{[^}]*color:var\(--butter\)/.test(roh)],
   /* Das Bierglas ist am 14.09.2026 gegangen — es hatte mit Arbeitszeit
      nichts zu tun. */
   ['Kein Glas mehr beim Export',       !/\.exglas\{/.test(roh)],
   ['Keine Wellen, keine Blasen',       !/@keyframes exwave/.test(roh) && !/@keyframes exbub/.test(roh)],
   ['Und kein Prost',                   !/Prost!/.test(roh)],
   /* ─── Die Kugel schreibt, seit 25.12.2026 ────────────────────── */
   ['Prozentzahl, Lichtspur, Welle und Glanz sind weg', !/\.(exspur|exwelle|exlicht|exb-glanz|expro|exring)\{/.test(roh)],
   ['Auch das bewegte Bild wird nicht mehr geladen', !/moji-leben\.webp|lebenVorladen/.test(roh)],
   ['Nichts ist unscharf', (() => { const i = roh.indexOf('Beim Export: die Kugel schreibt das Blatt'), j = roh.indexOf('.toast{position:fixed'); return i > 0 && j > i && !/blur\([1-9]/.test(roh.slice(i, j)); })()],
   ['Der Hauptfaden zeichnet nicht mit, solange das PDF entsteht', (() => { const i = roh.indexOf('function exOverlay('); const s = roh.slice(i, roh.indexOf('async function bueroHolen', i));
     const a = s.indexOf('const fristAn = '), b = s.indexOf('const briefAuf = '); return a > 0 && b > a && !/requestAnimationFrame|setInterval/.test(s.slice(0, a) + s.slice(b)); })()],
   ['Der Balken zaehlt in Bildern: im Hintergrund steht er', /fristDa \+= Math\.min\(100, Math\.max\(0, jetzt - vor\)\)/.test(roh)],
   ['Bewegt werden nur transform und opacity', (() => { const i = roh.indexOf('function exOverlay('); const s = roh.slice(i, roh.indexOf('async function bueroHolen', i));
     return !/\{ *(width|height|top|left|filter|clipPath|margin)\s*:/.test(s); })()],
   ['Das Unterschriftenblatt faltet sich in den Punkt', /sigFalten\(\)\.then\(von => \{ sigZu\(\); buildPdf\(exList\(\), von\); \}\);/.test(roh)],
   ['Und die Buehne faengt genau dort an', /const ov = exOverlay\(list, von\), t0 = performance\.now\(\);/.test(roh)],
   ['Der Tipp oeffnet den Tab ohne Warten davor',
    /stapel\.onclick = e => \{\s*if\(!ov\.classList\.contains\('tippbar'\)\) return;\s*if\(!\(ansehen && ansehen\(e\)\)\) los\(\);\s*\};/.test(roh)],
   ['Die Adresse lebt bis zum naechsten Export', /if\(_pdfAdresse\) URL\.revokeObjectURL\(_pdfAdresse\);/.test(roh)],
   ['buildPdf reicht Teilen und Ansehen weiter',
    /await ov\.wahl\(datei \? \(\) => navigator\.share\(\{ files:\[datei\], title:name \}\) : null,\s*\n\s*e => pdfAnsehen\(inhalt, name, datei, e\),/.test(roh)],
   ['Auf Android auch ohne Teilen ueber die Wahl', /const android = istAndroid\(\);[\s\S]{0,2200}if\(datei \|\| android \|\| post\)\{/.test(roh)],
   ['Und der Satz unter dem Blatt passt dazu', /'Tipp aufs Blatt zum Ansehen'\);/.test(roh) && !/zum Öffnen'\)/.test(roh)],
   ['Der Zeichner ist schon da, wenn jemand tippt', /if\(pdfSelbst\(\)\) pdfjsHolen\(\)\.catch/.test(roh)],
   ['Speichern nimmt die Adresse, die gerade gilt', /android \? null : \(\) => pdfSpeichern\(_pdfAdresse, name\)\);/.test(roh)],
   ['Gesendet wird genau die Datei, die man sieht', /senden:\(\) => bueroSenden\(inhalt, list, sendung\)\.then\(\(\) => bueroVermerken\(list\)\)/.test(roh)],
   ['Der Versand glaubt navigator.onLine nicht', (() => { const i = roh.indexOf('async function bueroSenden('); return i > 0 && !/if\(navigator/.test(roh.slice(i, roh.indexOf('\n}\n', i))); })()],
   ['Eine Kennung je Export, nicht je Tipp', /const sendung = post \? bueroKennung\(\) : '';\s*pdfAdresse\(inhalt\);/.test(roh)],
   ['Beim Druecken gibt es nach, solange der Finger liegt', /\.exdone\.tippbar \.exstapel:active\{scale:\.965\}/.test(roh)
    && /stapel\.addEventListener\('touchstart', \(\) => \{\}, \{ passive:true \}\);/.test(roh)],
   ['Hinter Brief und Umschlag liegt kein Blatt mehr', /\.exdone:is\(\.brief,\.post,\.da\) \.exblatt:is\(\.vorn,\.h1,\.h2\)\{opacity:0/.test(roh)],
   ['Wer Bewegung abbestellt hat, bekommt keine', /@media\(prefers-reduced-motion:reduce\)\{\s*\.exd-grund,\.exmoji,\.exblatt\.vorn/.test(roh)],
   ['Der Stufenaufstieg wartet, bis die Buehne weg ist', /const melden = \(\) => \$\('\.exdone'\) \? setTimeout\(melden, 400\) : toast\('Stufenaufstieg!/.test(roh)],
   ['Im Verlauf steht, was im Buero ist', /ME\.buero\[o\.y \+ '-' \+ o\.m\] \? ' · im Büro' : ''/.test(roh)],
   ['Die Buehne blendet weich aus', /await ov\.weg\(\);/.test(roh) && /\.exdone\.weg\{animation:halloWeg/.test(roh)],
  ].forEach(([n, re]) => {
    const gut = (typeof re === 'boolean') ? re : re.test(roh);
    E.push({ n, ok: gut, z: gut ? '' : 'Regel fehlt' });
  });

  let schlecht = 0;
  console.log('');
  E.forEach(e => {
    if (!e.ok) schlecht++;
    console.log((e.ok ? '  ok   ' : '  FEHL ') + e.n + (e.ok || !e.z ? '' : '  → ' + e.z));
  });
  console.log('');
  console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
  process.exit(schlecht || !dom.window.__FERTIG ? 1 : 0);
}, 1500);
