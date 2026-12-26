/* Testlauf: Kalender — nochmal auf den Tab tippen holt den laufenden
   Monat. Abgemeldet. */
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

ok('Abgemeldet (UID === null)', UID === null, 'UID=' + UID);

ME = normalize({ id:'t', vorname:'Marco', nachname:'Reimair', dob:'1990-05-04', av:3 });
enterApp();
var v = document.querySelector('#v-cal');
/* Kalender und Export stehen seit dem 21. September 2026 in der Leiste
   unten. Vorher waren es zwei Knoepfe in #fabbar — als die wegfielen,
   fand dieser Test sie nicht mehr, brach vor dem Zaehlen ab und
   meldete "0 gescheitert". Dabei war genau das Verhalten verloren, das
   er prueft. */
var tabKal = document.querySelector('#tabbar .tab[data-go="v-cal"]');
var tabExp = document.querySelector('#tabbar .tab[data-go="v-export"]');
var heute = new Date();
function imLaufenden(){ return CAL.y === heute.getFullYear() && CAL.m === heute.getMonth(); }
function woanders(){ CAL.y = 2025; CAL.m = 2; renderCal(); }

/* ── 0 · Nach Ab- und Wiederanmelden ist das Profilbild wieder da ──
   doLogout() versteckt es; bis 27.09.2026 holte es nichts zurueck, wenn
   man sich ohne Neuladen wieder anmeldete. Dann fehlte es in der Leiste,
   und der Gruss fand kein Ziel fuer seinen Flug. doLogout() selbst geht
   ins Netz, deshalb hier sein sichtbarer Teil von Hand. */
ok('Angemeldet steht das Profilbild in der Leiste',
   document.querySelector('#avwrap').style.display !== 'none');
var echtME = ME;
document.querySelector('#avwrap').style.display = 'none';
ME = null; loginScreen();
ok('Abgemeldet ist es weg', document.querySelector('#avwrap').style.display === 'none');
ME = echtME; enterApp();
ok('Wieder angemeldet ist es zurueck',
   document.querySelector('#avwrap').style.display !== 'none',
   document.querySelector('#avwrap').style.display);
ok('Und die Leiste steht', document.querySelector('#tabbar').style.display === 'grid');

/* ── 1 · Steht man schon auf dem Kalender, holt der Tipp den Monat ── */
woanders();
ok('Vorher Maerz 2025', CAL.y === 2025 && CAL.m === 2);
ok('Der Kalender ist die offene Ansicht', v.classList.contains('on'));
tabKal.dispatchEvent(new window.MouseEvent('click', { bubbles:true }));
ok('Zweiter Tipp holt den laufenden Monat', imLaufenden(), CAL.m + '/' + CAL.y);
ok('Die Ansicht ist als frisch vermerkt', v.classList.contains('frisch'));

/* ── 2 · Die Bewegung laeuft wirklich ──
   jsdom kennt Element.getAnimations() nicht; dort wird nur geprueft,
   dass die Regel greifen KANN. Der Ablauf selbst ist im Browser
   nachgemessen: 0,15 / 0,27 / 0,57 / 0,88 / 1,00 ueber 550 ms. */
var g = document.querySelector('#cal-grid');
var ti = document.querySelector('#cal-title');
if (typeof g.getAnimations === 'function') {
  ok('Das Gitter laedt sichtbar neu',
     g.getAnimations().map(function(a){ return a.animationName; }).indexOf('calFrisch') >= 0,
     g.getAnimations().map(function(a){ return a.animationName; }).join(','));
} else {
  ok('Das Gitter liegt in #v-cal, wo die Regel greift', v.contains(g));
}
ok('Der Titel steht in der Kopfleiste', !!ti.closest('.topbar') && !v.contains(ti));
ok('Und gleitet dorthin, wo der Monat liegt: von Maerz 2025 nach heute, also vor',
   ti.classList.contains('vor') && !ti.classList.contains('zurueck'), ti.className);

/* ── 3 · Ein Wechsel VON woanders laedt nicht neu ──
   Wer vom Export kommt, will die Ansicht wechseln, nicht neu laden —
   und soll den Monat wiederfinden, in dem er war. */
v.classList.remove('frisch');
woanders();
tabExp.dispatchEvent(new window.MouseEvent('click', { bubbles:true }));
ok('Export ist offen', document.querySelector('#v-export').classList.contains('on'));
tabKal.dispatchEvent(new window.MouseEvent('click', { bubbles:true }));
ok('Der Wechsel laedt nicht neu', !v.classList.contains('frisch'));
ok('Und laesst den Monat stehen', CAL.y === 2025 && CAL.m === 2, CAL.m + '/' + CAL.y);

/* ── 4 · Der Heute-Knopf macht jetzt dasselbe ── */
document.querySelector('#cal-today').dispatchEvent(new window.MouseEvent('click', { bubbles:true }));
ok('Heute-Knopf holt den laufenden Monat', imLaufenden());
ok('Im laufenden Monat braucht es ihn nicht', document.querySelector('#cal-today').hidden);
woanders(); renderCal();
ok('In einem anderen steht er da', !document.querySelector('#cal-today').hidden);
ok('Zurueck in der Zeit gleitet der Titel andersherum', ti.classList.contains('zurueck') && !ti.classList.contains('vor'), ti.className);
kalenderFrisch();
ok('Mit derselben Bewegung', v.classList.contains('frisch'));

/* ── 5 · Waehrend eines Zeitraums ruehrt sich nichts ──
   Dort ist der Kalender die Auswahlflaeche; ein Monatssprung mitten in
   der Auswahl waere ein Verlust. */
v.classList.remove('frisch');
woanders();
document.body.classList.add('zrmodus');
kalenderFrisch();
ok('Im Zeitraum-Modus bleibt der Monat', CAL.y === 2025 && CAL.m === 2);
ok('Und nichts laedt neu', !v.classList.contains('frisch'));
document.body.classList.remove('zrmodus');

/* ── 6 · Und nicht mitten im Blaettern ── */
_blaettert = true;
kalenderFrisch();
ok('Waehrend des Blaetterns bleibt der Monat', CAL.y === 2025 && CAL.m === 2);
_blaettert = false;

/* ── 7 · Das Osterei ──
   Ein Tipp auf den Schriftzug, und das Maennchen schaut vorbei. */
var marke = document.querySelector('#brand');
var wort  = document.querySelector('#brand-word');
var mo    = document.querySelector('#brand-moji');
ok('Der Schriftzug ist da', !!wort);
ok('Die Huelle fuers Maennchen liegt daneben', !!mo && !!mo.querySelector('img'));
ok('Das Bild ist noch nicht geladen', !mo.querySelector('img').getAttribute('src'),
   'so schleppt kein Start 16 KB mit, die niemand sieht');
ok('Und die Huelle liegt ausserhalb', !marke.classList.contains('eier'));

wort.dispatchEvent(new window.MouseEvent('click', { bubbles:true }));
ok('Der Tipp startet das Osterei', marke.classList.contains('eier'));
ok('Jetzt ist das Bild da', !!mo.querySelector('img').getAttribute('src'));
ok('Es ist das Maennchen, nicht die Kachel',
   mo.querySelector('img').getAttribute('src') === LOGO_MOJI);

/* Ein zweiter Tipp mittendrin darf nichts neu anwerfen. */
marke.classList.remove('eier');
wort.dispatchEvent(new window.MouseEvent('click', { bubbles:true }));
ok('Ein zweiter Tipp mittendrin prallt ab', !marke.classList.contains('eier'));

window.__EI = function(){
  ok('Danach ist das Osterei wieder weg', !marke.classList.contains('eier'));
  wort.dispatchEvent(new window.MouseEvent('click', { bubbles:true }));
  ok('Und laesst sich erneut ausloesen', marke.classList.contains('eier'));
  marke.classList.remove('eier');
};

/* Es kommt seit 14.09.2026 auch von selbst vorbei — aber selten, und nur
   wenn der Schriftzug wirklich zu sehen ist. */
ok('Das erste Mal kommt frueh',              EI_ERST === 60000, EI_ERST);
ok('Aber nicht sofort',                      EI_ERST > EI_DAUER * 20);
ok('Danach faengt der Abstand bei vier Minuten an', EI_VON === 240000, EI_VON);
ok('Und reicht bis neun',                    EI_BIS === 540000, EI_BIS);
ok('Spaeter also seltener als am Anfang',    EI_VON > EI_ERST_BIS);
ok('Gewuerfelt, nicht getaktet',             EI_BIS > EI_VON && EI_ERST_BIS > EI_ERST);
setTimeout(window.__EI, EI_DAUER + 250);

/* ── 7b · Die Monatsuebersicht steht offen in der Karte ──
   Seit 27.09.2026 kein Blatt mehr zum Antippen: Tage, Stunden, Balken
   und je Art eine Kachel — nur fuer Arten, die im Monat vorkommen. */
var mb = document.querySelector('#mbar');
ok('Die Uebersicht ist kein Knopf mehr', mb.tagName === 'DIV', mb.tagName);
ok('Und das Blatt dazu ist weg', !document.querySelector('#msheet') && typeof msAuf === 'undefined');
ok('Vorgelesen heisst sie Monatsuebersicht', mb.getAttribute('aria-label') === 'Monatsübersicht');
/* Marco, 26.12.2026: „die schaut noch nicht schoen aus, das harmoniert
   noch nicht so gut." Seither kein Balken, sondern Felder wie die Tage. */
ok('Kein Balken mehr und keine Beschriftung', !mb.querySelector('.mbbar, #mb-bar, .mbl'));
function kacheln(){ return Array.prototype.map.call(document.querySelectorAll('#mb-leg .ml b'), function(b){ return b.textContent; }); }
/* Februar 2025: kein Feiertag, nichts eingetragen — nur Arbeit. */
CAL.y = 2025; CAL.m = 1; renderCal();
ok('Ohne Eintraege steht nur die Arbeit da', kacheln().join(',') === 'Arbeit', kacheln().join(','));
ok('Allein sagt sie nichts Neues und bleibt weg', document.querySelector('#mb-leg').classList.contains('nur'));
ME.events['2025-02-10'] = { t:'urlaub', s:'full', text:'', aw:false };
ME.events['2025-02-11'] = { t:'urlaub', s:'full', text:'', aw:false };
ME.events['2025-02-12'] = { t:'krank',  s:'full', text:'', aw:false };
renderCal();
ok('Mit Urlaub und Krankheit: drei Kacheln, Sonstiges fehlt',
   kacheln().join(',') === 'Arbeit,Urlaub,Krankheit', kacheln().join(','));
ok('Keine Anordnung nach Anzahl mehr — immer dieselbe Reihe',
   !/\bn\d\b/.test(document.querySelector('#mb-leg').className), document.querySelector('#mb-leg').className);
ok('Dann stehen sie da', !document.querySelector('#mb-leg').classList.contains('nur'));
ok('Urlaub zeigt seine Stunden, ohne Nullen dahinter',
   document.querySelectorAll('#mb-leg .ml i')[1].textContent === '16 h',
   document.querySelectorAll('#mb-leg .ml i')[1].textContent);
ok('Jedes Feld kennt seine Art und damit seine Farbe',
   Array.prototype.map.call(document.querySelectorAll('#mb-leg .ml'), function(e){ return e.dataset.a; }).join(',') === 'arbeit,urlaub,krank');
ok('So breit wie der Anteil, aber nie zu schmal fuer den Namen',
   Array.prototype.every.call(document.querySelectorAll('#mb-leg .ml'), function(e){ var t = +e.style.getPropertyValue('--teil'); return t >= .3 && t <= 1; })
   && +document.querySelector('#mb-leg .ml').style.getPropertyValue('--teil') > .6);
ok('Oben stehen Stunden und Tage ausgeschrieben',
   /^\\d+(,\\d+)? Stunden\\d+ Tage$/.test(document.querySelector('#mb-v').textContent),
   document.querySelector('#mb-v').textContent);
/* Die Tage selbst */
function kt(d){ return document.querySelector('#cal-grid .cell[data-d="' + d + '"]'); }
ok('Unter der Zahl die Stunden, kurz', kt(10).querySelector('.hrs').textContent === '8 h', kt(10).textContent);
ok('Kein Zeichen mehr im Tag', !document.querySelector('#cal-grid .ico'));
ok('Zwei Urlaubstage nebeneinander sind ein Stueck', kt(10).classList.contains('vr') && kt(11).classList.contains('vl') && !kt(10).classList.contains('vl') && !kt(11).classList.contains('vr'));
ok('Der Krankheitstag daneben ist ein eigenes', !kt(12).classList.contains('vl') && !kt(12).classList.contains('vr'));
ok('Sonntag tritt zurueck und zeigt keine Stunden', kt(9).classList.contains('ruht') && !kt(9).querySelector('.hrs'));
ok('Ein Arbeitstag nicht', !kt(13).classList.contains('ruht') && !kt(13).dataset.t);
ok('Vorgelesen sagt der Tag, was er ist', kt(10).getAttribute('aria-label') === '10. Februar, Urlaub, 8 Stunden', kt(10).getAttribute('aria-label'));
ME.events['2025-02-08'] = { t:'urlaub', s:'full', text:'', aw:false };
ME.events['2025-02-09'] = { t:'urlaub', frei:true, ser:'x' };
renderCal();
ok('Ueber das Wochenende: Samstag und freier Sonntag haengen zusammen', kt(8).classList.contains('vr') && kt(9).classList.contains('vl') && kt(9).classList.contains('frei'));
ok('Aber nicht ueber die Woche hinaus', !kt(9).classList.contains('vr') && !kt(10).classList.contains('vl'));
ME.events['2025-02-17'] = { t:'zeit', za:1 }; ME.events['2025-02-18'] = { t:'zeit', za:2 };
renderCal();
ok('Zeitausgleich bleibt je Tag fuer sich', kt(17).dataset.t === 'zeit' && !kt(17).classList.contains('vr') && !kt(18).classList.contains('vl'));
['2025-02-08','2025-02-09','2025-02-17','2025-02-18'].forEach(function(k){ delete ME.events[k]; });
renderCal();
ok('Stunden so kurz wie moeglich', [8, 7.5, 8.25, 0.1, 120].map(kurzH).join(' ') === '8 7,5 8,25 0,1 120', [8, 7.5, 8.25, 0.1, 120].map(kurzH).join(' '));
ME.events['2025-02-13'] = { t:'eigen', s:'vm', text:'Kurs', aw:false };
renderCal();
ok('Vier Arten, vier Kacheln in derselben Reihe',
   kacheln().length === 4 && !/\bn\d\b/.test(document.querySelector('#mb-leg').className));
ok('Bis vier stehen sie in einer Reihe', !document.querySelector('#mb-leg').classList.contains('viele'));
ME.events['2025-02-17'] = { t:'zeit', za:-2 }; renderCal();
ok('Ab fuenf drei nebeneinander', kacheln().length === 5 && document.querySelector('#mb-leg').classList.contains('viele'), kacheln().join(','));
delete ME.events['2025-02-17'];
['2025-02-10','2025-02-11','2025-02-12','2025-02-13'].forEach(function(k){ delete ME.events[k]; });
renderCal();
ok('Wieder weg, wenn die Eintraege weg sind', kacheln().join(',') === 'Arbeit');

/* ── 7c · Die Seite passt immer auf den Schirm ──
   jsdom kennt keine Masse, also bekommt es hier welche: ein kleines
   iPhone (375 x 667) und ein grosses. Nachgemessen im Browser auf 16
   Groessen, auch im Safari und vom Homebildschirm: nirgends rollt es. */
(function(){
  var gitter = document.querySelector('#cal-grid'), karte = gitter.closest('.card'), leiste = document.querySelector('#tabbar');
  function mass(el, h){ Object.defineProperty(el, 'offsetHeight', { configurable:true, get:h }); }
  var zh = function(){ return parseFloat(gitter.style.getPropertyValue('--zh')); };
  var luft = function(){ return parseFloat(v.style.getPropertyValue('--luft')); };
  var reihen = gitter.querySelectorAll('.cell').length / 7, echt = window.innerHeight;
  mass(gitter, function(){ return reihen * zh(); });
  /* Zweimal die Luft: jsdom rechnet das calc() im Polster oben nicht aus,
     dort fehlt sie und steckt darum hier mit drin. */
  mass(karte, function(){ return reihen * zh() + 150 + 2 * luft(); });
  mass(leiste, function(){ return 80; });
  Object.defineProperty(gitter, 'clientWidth', { configurable:true, value:320 });
  function neu(h){ window.innerHeight = h; window.dispatchEvent(new Event('resize')); }
  function setz(h){ neu(h); var a = [zh(), luft()]; fitAll(); return { zh:zh(), luft:luft(), gleich: a[0] === zh() && a[1] === luft() }; }
  var klein = setz(480), gross = setz(900), winzig = setz(200);
  ok('Auf einem niedrigen Schirm werden die Tage flacher', klein.zh < gross.zh && klein.zh >= 24, klein.zh + ' / ' + gross.zh);
  ok('Dort bleibt keine Luft uebrig', klein.luft === 0, klein.luft);
  ok('Auf einem hohen werden sie nicht hoeher als noetig', gross.zh <= 320 / 7 * 1.22 + .01, gross.zh);
  ok('Der Rest wird Leerraum, aber nicht endlos', gross.luft === 14, gross.luft);
  ok('Nochmal gemessen kommt dasselbe heraus', klein.gleich && gross.gleich && winzig.gleich);
  ok('Unter 24 px geht es nie', winzig.zh === 24, winzig.zh);
  ok('Unten ist die Leiste freigehalten', parseFloat(v.style.getPropertyValue('--unten')) === 92, v.style.getPropertyValue('--unten'));
  /* Marco, 26.12.2026: ein Vermerk, bei offener Tastatur gespeichert, und
     der Kalender blieb zusammengeschoben. Das iPhone macht das Fenster
     dabei von 874 auf 559 kleiner, ohne resize zu melden. */
  neu(874); var voll = zh(), lang = v.style.minHeight;
  window.innerHeight = 559; renderCal();
  ok('Bei offener Tastatur gespeichert bleiben die Tage gross', zh() === voll, zh() + ' / ' + voll);
  ok('Und die Seite so lang wie vorher', v.style.minHeight === lang, v.style.minHeight + ' / ' + lang);
  window.innerHeight = 874; fitAll();
  ok('Ist die Tastatur weg, aendert sich nichts', zh() === voll, zh());
  window.innerHeight = 800; fitAll();
  ok('Ein wenig niedriger gilt sofort, das ist die Leiste vom Browser', v.style.minHeight === '800px', v.style.minHeight);
  neu(480);
  ok('Ein wirklich niedriges Fenster gilt auch', zh() < voll, zh());
  [gitter, karte, leiste].forEach(function(e){ delete e.offsetHeight; }); delete gitter.clientWidth;
  neu(echt);
})();
/* Heute */
CAL.y = new Date().getFullYear(); CAL.m = new Date().getMonth(); renderCal();
var hz = document.querySelector('#cal-grid .cell.today');
ok('Heute ist markiert, auch fuers Vorlesen', !!hz && +hz.dataset.d === new Date().getDate() && hz.getAttribute('aria-current') === 'date' && /heute/.test(hz.getAttribute('aria-label')));

/* ── 8 · Der Vermerk loest sich von selbst wieder ── */
kalenderFrisch();
ok('Frisch steht erst mal', v.classList.contains('frisch'));
window.__WEITER = function(){
  ok('Und ist danach wieder weg', !v.classList.contains('frisch'));
  ME = null;
  window.__FERTIG = true;
};
setTimeout(window.__WEITER, EI_DAUER + 700);
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

setTimeout(() => {
  const E = dom.window.__E || [];
  [['Das Datum wird frisch geholt, nicht aus NOW',
    /function kalenderFrisch\(\)\{[\s\S]{0,400}const heute = new Date\(\);/],
   ['Die Bewegung nimmt die symmetrische Kurve',
    /#v-cal\.frisch #cal-grid\{animation:calFrisch \.55s var\(--ease-blend\)\}/],
   ['Wer weniger Bewegung will, bekommt keine',
    /@media \(prefers-reduced-motion:reduce\)\{\s*\n\s*#v-cal\.frisch #cal-grid/],
   /* Seit 14.09.2026 als WebP und in voller Aufloesung — 385 x 315
      statt 120 x 98, und dabei kleiner als das PNG davor. */
   ['Das Maskottchen liegt freigestellt in der Datei',
    /const LOGO_MOJI = 'data:image\/webp;base64,/],
   ['Der Schriftzug macht Platz', /@keyframes eiWort\{/],
   ['Das Maennchen kommt und geht', /@keyframes eiRein\{/],
   ['Und wackelt dazwischen', /@keyframes eiWackel\{/],
   ['Die Huelle hat Hoehe, bevor das Bild da ist', /\.bmoji\{[\s\S]{0,200}aspect-ratio:385\/315/],
   ['Auch das Osterei achtet auf weniger Bewegung',
    /prefers-reduced-motion:reduce\)\{\s*\n\s*\.brand\.eier \.bmoji/],
   /* Von selbst nur dort, wo der Schriftzug steht — nicht hinter einem
      Blatt, nicht im Funnel, nicht bei ruhiger Bewegung. */
   ['Von selbst nur bei ruhigem Schirm', /function eiFrei\(\)\{/],
   ['Nicht hinter einem Blatt',          /if\(k\.contains\('locked'\)\) return false;/],
   ['Nicht ohne Kopfleiste',             /if\(k\.contains\('nobar'\)\) return false;/],
   ['Nicht im Zeitraum',                 /if\(k\.contains\('zrmodus'\)\) return false;/],
   ['Nicht im offenen Menue',            /\$\('#menu'\)\.classList\.contains\('on'\)\) return false;/],
   ['Und nicht, wenn die Seite ruht',    /if\(document\.hidden\) return false;/],
   ['Jedes Mal neu gewuerfelt',
    /von \+ Math\.random\(\) \* \(bis - von\)/],
   ['Das erste Mal kommt frueher',       /planen\(true\);/],
   /* 26.12.2026: dieselben weichen Felder wie im Kalender, bis vier in
      einer Reihe, ab fuenf drei nebeneinander. Nichts zum Wischen mehr. */
   ['Die Felder teilen sich die Reihe nach ihrem Anteil', /\.ml\{flex:var\(--teil,1\) 1 calc\(\(100% - 12px\) \/ 4\);/],
   ['Was nicht passt, steht darunter statt daneben', /\.mleg\{display:flex;flex-wrap:wrap;/],
   ['Ab fuenf Arten drei nebeneinander', /\.mleg\.viele \.ml\{flex-basis:calc\(\(100% - 8px\) \/ 3\)\}/],
   ['Tag und Feld holen ihre Farbe an derselben Stelle', /\[data-t=urlaub\],\[data-a=urlaub\]\{--kf:var\(--c-urlaub-rgb\)\}/],
   ['Und sind gleich kraeftig', (roh) => /\.ml\{[^}]*rgba\(var\(--kf\),var\(--kal-deck\)\)/.test(roh) && /\.cell\[data-t\]::before\{[^}]*var\(--fd,var\(--kal-deck\)\)/.test(roh)],
   ['Die Farbmarken stehen in allen drei Fassungen', (roh) => roh.split('--kal-deck:').length === 4 && roh.split('--kal-grund:').length === 4 && roh.split('--kal-arb:').length === 4],
   ['Arbeit traegt die Marke', (roh) => /arbeit: 'var\(--butter\)'/.test(roh) && /\[data-a=arbeit\]\{--kf:var\(--marke-rgb\)\}/.test(roh)],
   ['Klein beschriftet', /\.ml b\{[^}]*font-size:11px;/],
   ['Weniger Bewegung: die Felder stehen', /prefers-reduced-motion:reduce\)\{ \.ml\{animation:none\} \}/],
   /* Heute: kein Kreis, sondern ein Feld wie die anderen, etwas kleiner. */
   ['Heute ist ein volles Feld in der Form der anderen', /\.cell\.today::after\{[^}]*inset:3px;[^}]*border-radius:13px;[^}]*linear-gradient\(140deg,#C643FE,#A716E8\)/],
   ['Es pulst nicht mehr', (roh) => !/heutePuls|heutePunkt/.test(roh)],
   ['Ein Tag hat keinen Kasten', (roh) => !/\n\.cell\{[^}]*(border:|background:)/.test(roh)],
   ['Der Kopf ist ohne Flaeche', /body\.titeloben \.topbar\{[^}]*background:none;border-bottom-color:transparent/],
   ['Im Kalender geht er beim Rollen mit', /body\.titeloben\.kal \.topbar\{position:relative;top:0\}/],
   ['Vom Homebildschirm kommt der Abstand zur Statusleiste nicht zweimal', /--ko:18px;--kw:calc\(var\(--ko\) - min\(var\(--oben\),var\(--ko\) - 4px\)\)/],
   /* Ob die Tastatur weg ist, sagt am iPhone nur der sichtbare Ausschnitt. */
   ['Geht die Tastatur, wird neu gemessen', /visualViewport\.addEventListener\('resize', \(\) => \{ if\(window\.visualViewport\.scale < 1\.05\) fitAll\(\); \}\)/],
   ['Ein echtes resize misst immer neu', /addEventListener\('resize', \(\) => \{ FENSTER\.b = 0; fitAll\(\); \}\)/],
   ['Auch die Buehne erkennt die Tastatur an der Hoehe ohne sie', /const tast = fensterHoch\(\) - h > 120;/],
   ['Die Hoehe der Tage wird gemessen, bevor die Seite ihre bekommt', /if\(el\.id === 'v-cal'\) kalPasst\(\);\s*el\.style\.minHeight = '0px';/]
  ].forEach(([n, re]) => { const b = typeof re === 'function' ? !!re(roh) : re.test(roh); E.push({ n, ok: b, z: b ? '' : 'fehlt' }); });

  let schlecht = 0;
  console.log('');
  E.forEach(e => {
    if (!e.ok) schlecht++;
    console.log((e.ok ? '  ok   ' : '  FEHL ') + e.n + (e.ok || !e.z ? '' : '  → ' + e.z));
  });
  console.log('');
  console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
  process.exit(schlecht || !dom.window.__FERTIG ? 1 : 0);
}, 4200);
