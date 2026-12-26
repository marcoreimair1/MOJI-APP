/* Testlauf: Mehrere Tage eintragen (frueher „Zeitraum eintragen").

   Seit 27.09.2026 zeigt die Kachel die drei Arten als Zeichen, eine Wahl
   klappt darunter auf und erklaert jede Art, im Kalender stehen Von und
   Bis wie in einem Buchungskalender, die gewaehlten Tage liegen auf einem
   Band, und der Eintragen-Knopf nennt die Zahl der Tage.

   Gerechnet wird im Maerz 2025: Mo–Fr 8 h, Sa 4 h, Sonntag frei, kein
   Feiertag zwischen 10. und 21. Abgemeldet — wie die anderen Reihen. */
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

const pruef = `
window.__E = [];
function ok(n, b, z){ window.__E.push({ n:n, ok:!!b, z: z===undefined?'':String(z) }); }
function tipp(el){ el.dispatchEvent(new window.MouseEvent('click', { bubbles:true })); }
function tag(d){ return document.querySelector('#cal-grid .cell[data-d="' + d + '"]'); }
function klein(){ return document.querySelector('#cal-title small'); }

ME = normalize({ id:'t', vorname:'Marco', nachname:'Reimair', dob:'1990-05-04', av:3 });
enterApp();

/* ── 1 · Die Kachel sagt, was sie tut ── */
var kopf = document.querySelector('#qopen');
ok('Die Kachel nennt Urlaub und Krankenstand',
   kopf.textContent.indexOf('Urlaub, Krankenstand') >= 0, kopf.textContent);
ok('In einer einzigen Zeile', kopf.textContent.trim() === 'Urlaub, Krankenstand & mehr' && !kopf.querySelector('small'), kopf.textContent.trim());
ok('Dass man Von und Bis antippt, steht in der Wahl', /Von und bis antippen/.test(document.querySelector('.zrk-wie').textContent));
ok('Das abstrakte „Zeitraum eintragen" steht nicht mehr darauf',
   kopf.textContent.indexOf('Zeitraum') < 0);
var zeichen = document.querySelectorAll('.zrk-arten [data-zi]');
ok('Drei Zeichen fuer die drei Arten', zeichen.length === 3);
ok('Alle drei tragen ihr Symbol aus ICONS',
   Array.prototype.every.call(zeichen, function(z){
     /* Verglichen wird, was der Browser aus ICONS macht — er schreibt
        <path/> beim Einsetzen als <path></path> zurueck. */
     var soll = document.createElement('i'); soll.innerHTML = ICONS[z.dataset.zi];
     return !!z.querySelector('svg') && z.innerHTML === soll.innerHTML;
   }));

/* ── 2 · Die Wahl ── */
var zrk = document.querySelector('#zrk');
tipp(kopf);
ok('Ein Tipp klappt die Wahl auf', zrk.classList.contains('auf'));
ok('Und sagt das auch Vorlesegeraeten', kopf.getAttribute('aria-expanded') === 'true');
ok('Der Kalender tritt so lange zurueck', document.querySelector('#v-cal').classList.contains('zrk-offen'));
var zeilen = document.querySelectorAll('#zrk-opts .zo');
ok('Drei Zeilen: Urlaub, Krankenstand, Vermerk',
   zeilen.length === 3 && zeilen[0].dataset.zt === 'urlaub'
   && zeilen[1].dataset.zt === 'krank' && zeilen[2].dataset.zt === 'eigen');
ok('Jede Zeile erklaert sich mit einem Satz',
   Array.prototype.every.call(zeilen, function(z){ return z.querySelector('small').textContent.length > 10; }));
ok('Beim Urlaub steht, wie viel noch offen ist',
   /offen$/.test(document.querySelector('#zo-urlaub').textContent),
   document.querySelector('#zo-urlaub').textContent);
ok('Darunter die drei Schritte', document.querySelectorAll('.zrk-wie em').length === 3);

/* Marco, 26.12.2026: Lag unter dem Tipp daneben ein Kalendertag, ging der
   gleich mit auf. Jetzt faengt eine Flaeche ihn ab. */
var grund = document.querySelector('#zrk-grund');
function zeig(el, art, x, y){ el.dispatchEvent(new window.MouseEvent(art, { bubbles:true, clientX:x, clientY:y })); }
zeig(grund, 'pointerdown', 100, 500);
ok('Beim Aufsetzen des Fingers bleibt sie noch offen, sonst traefe der Tipp den Tag darunter', zrk.classList.contains('auf'));
zeig(grund, 'pointerup', 101, 501);
ok('Auch beim Abheben, bis der Tipp fertig ist', zrk.classList.contains('auf'));
tipp(grund);
ok('Ein Tipp daneben schliesst sie', !zrk.classList.contains('auf'));
ok('Und oeffnet keinen Tag', !document.querySelector('#sheet').classList.contains('on'));
ok('Die Leiste unten ist wieder frei', !document.body.classList.contains('zrkoffen'));
zrkAuf(true);
ok('Solange sie offen ist, laesst die Leiste Tipps durch', document.body.classList.contains('zrkoffen'));
var monatVor = CAL.m;
zeig(grund, 'pointerdown', 300, 500); zeig(grund, 'pointermove', 200, 500); zeig(grund, 'pointermove', 60, 500); zeig(grund, 'pointerup', 60, 500);
ok('Ein Wisch daneben schliesst sie auch', !zrk.classList.contains('auf'));
ok('Und blaettert den Monat nicht um', CAL.m === monatVor && !document.querySelector('#cal-grid').style.transform);
zrkAuf(true); go('v-export');
ok('Wechselt die Ansicht, geht sie zu', !zrk.classList.contains('auf') && !document.body.classList.contains('zrkoffen'));
go('v-cal'); zrkAuf(true); tipp(grund);
ok('Und der Kalender ist wieder da', !document.querySelector('#v-cal').classList.contains('zrk-offen'));
zrkAuf(true);
document.querySelector('.zo').dispatchEvent(new window.Event('pointerdown', { bubbles:true }));
ok('Ein Tipp in die Wahl schliesst sie nicht', zrk.classList.contains('auf'));
document.dispatchEvent(new window.KeyboardEvent('keydown', { key:'Escape' }));
ok('Escape schliesst sie', !zrk.classList.contains('auf'));

/* ── 3 · Urlaub gewaehlt: der erste Schritt ── */
CAL.y = 2025; CAL.m = 2; renderCal();
zrkAuf(true);
tipp(zeilen[0]);
ok('Der Modus laeuft', zrModus());
ok('Die Kachel faellt zusammen', zrk.classList.contains('weg'));
ok('Unter dem Monat steht, was eingetragen wird, und der erste Schritt',
   klein().classList.contains('zr-schritt') && klein().textContent === 'Urlaub: ersten Tag antippen', klein().textContent);
ok('Der Heute-Knopf weicht so lange', document.querySelector('#cal-today').hidden);
ok('Unten steht, was vom Urlaub offen ist', / (Tage?|h) Urlaub offen$/.test(document.querySelector('#zr-sum').textContent), document.querySelector('#zr-sum').textContent);
ok('Von ist das gefragte Feld', document.querySelector('#zrs-von').classList.contains('dran'));
ok('Bis noch nicht', !document.querySelector('#zrs-bis').classList.contains('dran'));
ok('Eintragen bleibt aus, bis ein Tag gewaehlt ist', document.querySelector('#zr-ok').disabled);
ok('Eine Welle zeigt, dass man jetzt in den Kalender tippt',
   document.querySelector('#cal-grid').classList.contains('zr-welle'));
ok('Jede Zelle hat ihre eigene Verzoegerung',
   tag(10).style.getPropertyValue('--w') !== tag(21).style.getPropertyValue('--w'));

/* ── 4 · Erster Tag ── */
tipp(tag(10));
ok('Der Tipp setzt den Anfang', Q.from && Q.from.getDate() === 10 && !Q.to);
ok('Der Tag ist markiert und federt nach',
   tag(10).classList.contains('zr-edge') && tag(10).classList.contains('zr-neu'));
var jahr = new Date().getFullYear() === 2025 ? '' : ' 2025';
ok('Von zeigt den Tag, kurz und mit Jahr, weil es nicht das laufende ist',
   document.querySelector('#zrs-von-b').textContent === 'Mo, 10. Mär' + jahr,
   document.querySelector('#zrs-von-b').textContent);
ok('Im laufenden Jahr ohne Jahr', zrTag(new Date()).indexOf(String(new Date().getFullYear())) < 0);
ok('Jetzt ist Bis gefragt',
   document.querySelector('#zrs-bis').classList.contains('dran')
   && document.querySelector('#zrs-von').classList.contains('voll'));
ok('Der Kopf sagt den zweiten Schritt', klein().textContent === 'Urlaub: letzten Tag antippen', klein().textContent);
ok('Ein einzelner Tag laesst sich schon eintragen',
   !document.querySelector('#zr-ok').disabled
   && document.querySelector('#zr-ok-t').textContent === '1 Tag eintragen',
   document.querySelector('#zr-ok-t').textContent);
ok('Und die Zeile darunter sagt das', /Nur dieser eine Tag/.test(document.querySelector('#zr-sum').textContent));
ok('Noch kein Band bei einem einzelnen Tag', !document.querySelector('.zr-band'));

/* ── 5 · Letzter Tag ── */
tipp(tag(21));
ok('Der zweite Tipp setzt das Ende', Q.to && Q.to.getDate() === 21);
ok('10. bis 21. Maerz sind 11 Arbeitstage', zrZaehlen().tage === 11, zrZaehlen().tage);
ok('Der Knopf nennt sie', document.querySelector('#zr-ok-t').textContent === '11 Tage eintragen',
   document.querySelector('#zr-ok-t').textContent);
ok('Der Kopf auch', klein().textContent === 'Urlaub: 11 Arbeitstage', klein().textContent);
ok('Die Tage dazwischen liegen auf dem Band',
   tag(12).classList.contains('zr-mid') && tag(21).classList.contains('zr-edge'));
ok('Der Sonntag zaehlt nicht', tag(16).classList.contains('zr-off'));
var baender = document.querySelectorAll('#cal-grid .zr-band');
ok('Das Band ist gelegt', baender.length >= 1, baender.length);
ok('Es wischt herein, weil das Ende gerade gesetzt wurde',
   Array.prototype.every.call(baender, function(b){ return b.classList.contains('neu'); }));
ok('Es liegt vor den Zellen, also darunter', document.querySelector('#cal-grid').firstElementChild.classList.contains('zr-band'));
ok('Kein Feld ist mehr gefragt',
   !document.querySelector('#zrs-von').classList.contains('dran')
   && !document.querySelector('#zrs-bis').classList.contains('dran'));
renderCal();
ok('Neu gezeichnet liegt es ohne Wisch da',
   document.querySelectorAll('#cal-grid .zr-band.neu').length === 0
   && document.querySelectorAll('#cal-grid .zr-band').length >= 1);

/* ── 6 · Rueckwaerts und von vorn ── */
tipp(tag(20));
ok('Ein dritter Tipp faengt von vorn an', Q.from.getDate() === 20 && !Q.to);
tipp(tag(18));
ok('Ein frueherer Tag wird zum Anfang', Q.from.getDate() === 18 && Q.to.getDate() === 20);
tipp(document.querySelector('#zrs-bis'));
ok('Ein Tipp auf Bis nimmt nur das Ende heraus', Q.from.getDate() === 18 && !Q.to);
tipp(document.querySelector('#zrs-von'));
ok('Ein Tipp auf Von faengt ganz neu an', !Q.from && !Q.to);
ok('Dann ist Eintragen wieder aus', document.querySelector('#zr-ok').disabled);

/* ── 7 · Mehrere Tage sind immer ganze Tage ──
   Nachgerechnet am 27.09.2026: mit halbem Umfang war ein Samstag mit nur
   einem Dienstblock bei „Vormittag" ein ganzer Urlaubstag und bei
   „Nachmittag" ein Eintrag ohne Wirkung. */
ok('Beim Zeitraum gibt es keinen Umfang mehr', !document.querySelector('#q-scope') && !document.querySelector('#zrp-umfang'));
ok('Der Umfang ist immer der ganze Tag', Q.scope === 'full');
tipp(tag(10)); tipp(tag(21));
var sum = document.querySelector('#zr-sum').textContent;
ok('Live mitgerechnet: 10. bis 21. Maerz sind 84 h Urlaub', /11 Arbeitstage · 84,00 h Urlaub/.test(sum), sum);
/* Seit 02.10.2026 wertneutral: im Stundenkonto (Vorgabe) zaehlen die
   Stunden, Urlaubstage stehen nicht dabei. Im Tagekonto ist jeder
   Diensttag ein Tag, auch der kurze Samstag (OGH 9 ObA 78/24x). */
ok('Im Stundenkonto ohne Urlaubstage', !/Urlaubstag/.test(sum), sum);
/* Maerz 2025 liegt vor dem Beginn des Kontos — die Zeile sagt es. */
ok('Vor Kontobeginn: wird nicht abgezogen', sum.indexOf('davon 84,00 h vor Beginn deines Urlaubskontos (' + ME.konten.startJahr + ') — wird nicht abgezogen') >= 0, sum);
tipp(document.querySelector('#zrs-von'));
ME.konten.modus = 'tage';
tipp(tag(10)); tipp(tag(21));
sum = document.querySelector('#zr-sum').textContent;
ok('Im Tagekonto: 11 Urlaubstage, der Samstag ist ein ganzer', /11 Arbeitstage · 84,00 h Urlaub · 11 Urlaubstage/.test(sum), sum);
tipp(document.querySelector('#zrs-von'));
ME.konten.modus = 'stunden';

/* ── 8 · Eintragen ── */
tipp(tag(10)); tipp(tag(12));
tipp(document.querySelector('#zr-ok'));
ok('Eingetragen wird immer der ganze Tag', ['2025-03-10','2025-03-11','2025-03-12'].every(function(k){ return ME.events[k].s === 'full'; }));
var drei = ['2025-03-10','2025-03-11','2025-03-12'];
ok('Drei Urlaubstage stehen im Profil',
   drei.every(function(k){ return ME.events[k] && ME.events[k].t === 'urlaub'; }));
ok('Als eine Serie', ME.events['2025-03-10'].ser === '2025-03-10>2025-03-12', ME.events['2025-03-10'].ser);
ok('Der Modus ist vorbei', !zrModus());
ok('Oben steht wieder nur der Monat', !klein() && document.querySelector('#cal-title').textContent === 'März 2025', document.querySelector('#cal-title').textContent);
ok('Der Knopf ist fuer das naechste Mal wieder an', !document.querySelector('#zr-ok').disabled);
ok('Kein Band bleibt liegen', !document.querySelector('#cal-grid .zr-band'));
ok('Die Kachel ist zurueck', !zrk.classList.contains('weg'));
_qBusy = false;

/* ── 9 · Schon belegte Tage werden genannt ── */
zrAn('urlaub');
tipp(tag(10)); tipp(tag(14));
ok('Die Zeile nennt die drei schon belegten',
   /3 schon belegt, werden ersetzt/.test(document.querySelector('#zr-sum').textContent),
   document.querySelector('#zr-sum').textContent);
tipp(document.querySelector('#zr-weg'));
ok('Abbrechen beendet den Modus', !zrModus());
ok('Der Knopf heisst jetzt Abbrechen', document.querySelector('#zr-weg').textContent.trim() === 'Abbrechen');

/* ── 9b · Freie Tage im Zeitraum tragen die Farbe, zaehlen aber nicht ──
   Marco, 28.09.2026: der Sonntag mitten im Urlaub soll im Kalender
   mit dazugehoeren; antippen sagt, dass er nicht verrechnet wurde. */
CAL.y = 2025; CAL.m = 2; renderCal();
ME.events['2025-03-23'] = { t:'zeit', za:3 };        /* an einem Sonntag gearbeitet */
var vorM = monthSums(monthRows(ME, 2025, 2)).urlaub;
zrAn('urlaub');
tipp(tag(17)); tipp(tag(31));
tipp(document.querySelector('#zr-ok'));
var so16 = ME.events['2025-03-16'], so30 = ME.events['2025-03-30'];
ok('Der Sonntag im Zeitraum bekommt einen Eintrag „frei"', !ME.events['2025-03-16']
   && so30 && so30.frei === true && so30.t === 'urlaub' && so30.ser === '2025-03-17>2025-03-31', JSON.stringify(so30));
ok('Was an einem Sonntag schon stand, bleibt stehen', ME.events['2025-03-23'].t === 'zeit' && ME.events['2025-03-23'].za === 3);
ok('Er zaehlt nichts', evalDay(ME, 2025, 2, 30).urlaub === 0 && evalDay(ME, 2025, 2, 30).frei === true);
ok('Und sagt es in der Zeile fuers PDF', evalDay(ME, 2025, 2, 30).note === 'Urlaub · kein Dienst');
ok('Im Kalender traegt er die Farbe, gestrichelt', tag(30).classList.contains('frei') && tag(30).dataset.t === 'urlaub');
ok('Gezaehlt werden nur die 13 Arbeitstage, nicht die Sonntage', /^13 Tage eingetragen/.test(document.querySelector('#toast-t').textContent),
   document.querySelector('#toast-t').textContent);
/* 17.–31. Maerz 2025: elf Werktage zu 8 h und zwei Samstage zu 4 h. */
ok('Die Sonntage aendern die Stunden nicht: 96 h Urlaub mehr im Maerz', monthSums(monthRows(ME, 2025, 2)).urlaub - vorM === 96,
   vorM + ' → ' + monthSums(monthRows(ME, 2025, 2)).urlaub);
openSheet(2025, 2, 30);
ok('Antippen: der Hinweis sagt, wozu er gehoert und dass er nicht zaehlt',
   document.querySelector('#sh-frei').style.display === 'flex'
   && document.querySelector('#sh-frei-t').textContent === 'Teil deines Urlaubs vom 17. März bis 31. März. Weil du an diesem Tag keinen Dienst hast, wird er nicht vom Urlaubskonto abgezogen.',
   document.querySelector('#sh-frei-t').textContent);
tipp(document.querySelector('#sh-save'));
ok('Nochmal gespeichert bleibt er ein freier Tag der Serie', ME.events['2025-03-30'].frei === true && ME.events['2025-03-30'].ser === '2025-03-17>2025-03-31');
openSheet(2025, 2, 18);
ok('Ein normaler Tag hat den Hinweis nicht', document.querySelector('#sh-frei').style.display === 'none');
closeSheet();
/* Derselbe Zeitraum als Krankenstand: auch der freie Sonntag wird einer
   (vorher blieb er „Teil deines Urlaubs" mitten im Krankenstand). */
_qBusy = false;
zrAn('krank');
tipp(tag(17)); tipp(tag(31));
tipp(document.querySelector('#zr-ok'));
ok('Der freie Sonntag wechselt mit', ME.events['2025-03-30'].t === 'krank' && ME.events['2025-03-30'].frei === true, JSON.stringify(ME.events['2025-03-30']));
ok('Der Zeitausgleich am Sonntag bleibt', ME.events['2025-03-23'].t === 'zeit');
_qBusy = false;
/* Kuerzer neu eingetragen: der Sonntag am Rand gehoert zu keiner Serie mehr. */
Object.keys(ME.events).forEach(function(k){ if(k >= '2025-03-17' && k <= '2025-03-31' && k !== '2025-03-23') delete ME.events[k]; });
zrAn('urlaub'); tipp(tag(17)); tipp(tag(31)); tipp(document.querySelector('#zr-ok')); _qBusy = false;
zrAn('krank'); tipp(tag(31)); tipp(tag(31)); tipp(document.querySelector('#zr-ok')); _qBusy = false;
ok('Kuerzer: Urlaub bis 29., Krankenstand am 31.', ME.events['2025-03-29'].t === 'urlaub' && ME.events['2025-03-31'].t === 'krank');
ok('Der Sonntag dazwischen liegt nicht mehr im Urlaub und geht', !ME.events['2025-03-30'], JSON.stringify(ME.events['2025-03-30']));
Object.keys(ME.events).forEach(function(k){ if(k >= '2025-03-17' && k <= '2025-03-31') delete ME.events[k]; });

/* ── 10 · Krankenstand und Vermerk ── */
zrAn('krank');
var sumK = (tipp(tag(10)), tipp(tag(11)), document.querySelector('#zr-sum').textContent);
ok('Beim Krankenstand die Stunden, ohne Urlaubstage', /2 Arbeitstage · 16,00 h Krankenstand/.test(sumK) && !/Urlaubstag/.test(sumK), sumK);
ok('Und kein Urlaubskonto', !/offen/.test(sumK), sumK);
ok('Oben steht Krankenstand', klein().textContent === 'Krankenstand: 2 Arbeitstage', klein().textContent);
zrAus();
zrAn('eigen');
ok('Beim Vermerk steht das Textfeld da', document.querySelector('#q-textwrap').style.display === 'block');
ok('Oben heisst es Vermerk', klein().textContent === 'Vermerk: ersten Tag antippen', klein().textContent);
ok('Die Schriftfarbe ist gesetzt', !!document.body.style.getPropertyValue('--zrf-tx'));
zrAus();
ok('Und wieder weggeraeumt', !document.body.style.getPropertyValue('--zrf-tx'));

/* ── 11 · Was vom Urlaub bleibt ──
   Stand bis 26.12.2026 als Kaestchen in der Kopfleiste, seither unten bei
   der Summe. Gerechnet wird im laufenden Jahr, dort zieht das Konto ab. */
(function(){
  var jetzt = new Date(); CAL.y = jetzt.getFullYear(); CAL.m = jetzt.getMonth(); renderCal();
  ME.konten.startJahr = CAL.y; ME.konten.topfW = 5;
  zrAn('urlaub');
  var vor = zrStand(), t = null;
  for(var d = 1; d < 28 && !t; d++){ var x = new Date(CAL.y, CAL.m, d); if(x.getDay() > 0 && x.getDay() < 6 && qTouched(x)) t = d; }
  tipp(tag(t)); tipp(tag(t));
  var nach = document.querySelector('#zr-sum').textContent;
  ok('Vorher: was offen ist', /Urlaub offen$/.test(vor.replace(/<[^>]*>/g, '')), vor);
  ok('Nachher: was dann noch bleibt', /Danach noch [\\d,]+ (Tage?|h) offen/.test(nach), nach);
  zrAus();
})();

ME = null;
window.__FERTIG = true;
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

const E = dom.window.__E || [];
[['Die Leiste hat ihre Hoehe aus --zrk-h, mit dem auch gerechnet wird',
  /\.zrk\{position:relative;height:var\(--zrk-h\);/],
 /* Marco, 26.12.2026: „die Symbole, die so leicht animiert sind, mit
    diesem leichten Farbverlauf — das hat sich besser angefuehlt". */
 ['Sie traegt den Verlauf in der Marke', /\.zrk\{[^}]*linear-gradient\(105deg,rgba\(var\(--marke-rgb\),\.17\)/],
 ['Die Sonne dreht sich', /\[data-zi=urlaub\] svg\{animation:zkSonne 9s/],
 ['Das Kreuz pocht', /\[data-zi=krank\] svg\{animation:zkPuls 9s/],
 ['Der Stift kritzelt', /\[data-zi=eigen\] svg\{animation:zkStift 9s/],
 ['Die Wahl legt sich ueber den Kalender, statt ihn zu schieben',
  /\.zrk-wahl\{position:absolute;/],
 ['Sie waechst aus der Kachel heraus', /\.zrk-wahl\{[\s\S]{0,700}transform-origin:50% -24px/],
 ['Das Band wischt mit clip-path, nicht mit scaleX', /@keyframes zrBand\{from\{clip-path:inset\(0 100% 0 0/],
 ['Gefaerbt ist nur die Auswahl: was schon dasteht und das Feld von heute treten zurueck',
  /body\.zrmodus \.cell\.zr-mid::before,body\.zrmodus \.cell\.zr-edge::before,body\.zrmodus \.cell\.today::after\{opacity:0\}/],
 ['Erst das Feld, dann der Kalender: er misst, was es uebrig laesst', !/renderCal\(\);\s*zrMalen\(\);/.test(roh)],
 ['Was nicht zaehlt, wird im Inhalt leiser, ohne Naht zwischen zwei Feldern', !/\.cell\.zr-off\{opacity/.test(roh) && /\.cell\.zr-off\[data-t\]\{--fd:calc\(var\(--kal-deck\) \* \.4\)\}/.test(roh)],
 ['Das Band wird nach dem Messen gelegt', /fitAll\(\);\s*if\(zrModus\(\)\) zrBand\(\);/],
 ['Kein Umfang-Schalter mehr im Zeitraum', !roh.includes('id="q-scope"') && !roh.includes('#q-scope')],
 ['Andruecken ueber scale, nicht transform', /\.zrk:active\{scale:\.985\}/],
 ['Weniger Bewegung: Kachel und Wahl ruhig',
  /prefers-reduced-motion:reduce\)\{\s*\n\s*\.zrk::before,\.zrk-arten i svg\{animation:none\}/],
 ['Weniger Bewegung: Band, Nachfedern und Welle ruhig',
  /\.zr-band\.neu,body\.zrmodus \.cell\.zr-neu,#cal-grid\.zr-welle \.cell\{animation:none\}/],
 ['Die Welle fragt matchMedia in try/catch — jsdom kennt es nicht',
  /function zrWelle\(\)\{[\s\S]{0,120}try\{ if\(matchMedia/],
 ['Das Band folgt Groessenaenderungen', /addEventListener\('resize', \(\) => \{ if\(zrModus\(\)\) zrBand\(\); \}\);/],
 ['Hinter der Wahl liegt die Flaeche der Pop-ups, ueber den ganzen Bildschirm', /\.zrk-grund\{position:fixed;inset:0;z-index:-1;background:rgba\(var\(--s-schatten\),\.44\);touch-action:none;/],
 ['Und es schneit nicht ueber die Wahl', /body\.zrkoffen #schnee\{opacity:0\}/],
 ['Auch auf der Leiste unten schliesst ein Tipp nur', /body\.zrkoffen \.tabbar\{pointer-events:none\}/],
 ['Die alte Pille ist weg', !roh.includes('<span class="zrk-txt">Zeitraum eintragen</span>')],
 ['„Eintrag verwerfen" heisst jetzt Abbrechen', !roh.includes('Eintrag verwerfen')]
].forEach(([n, t]) => {
  const b = t instanceof RegExp ? t.test(roh) : !!t;
  E.push({ n, ok: b, z: b ? '' : 'fehlt' });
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
