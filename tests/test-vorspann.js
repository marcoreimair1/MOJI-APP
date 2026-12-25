/* Testlauf: Vorspann — MOJI und seine Kugel, und die Reihenfolge Vorspann →
   Profilbild. Abgemeldet. Geprueft werden die gesetzten Werte, nicht das
   Aussehen: jsdom kennt kein el.animate, die Bahn der Kugel laesst sich aber
   nachrechnen (spBahn), und die Uebergaben stehen in Klassen und Uhren. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const DATEI = process.argv[2] || path.join(__dirname, '..', 'index.html');
const vc = new VirtualConsole();
['jsdomError','error','warn'].forEach(e => vc.on(e, () => {}));

const dom = new JSDOM(fs.readFileSync(DATEI, 'utf8'), {
  url: 'https://moji-app.at/', runScripts: 'dangerously',
  pretendToBeVisual: true, virtualConsole: vc
});

const pruef = `
window.__E = [];
function ok(n, b, z){ window.__E.push({ n:n, ok:!!b, z: z===undefined?'':String(z) }); }

ok('Abgemeldet (UID === null)', UID === null, 'UID=' + UID);

/* ── 1 · Zeiten stehen und sind plausibel ── */
ok('INTRO_MIN 2,2 s', INTRO_MIN === 2200, INTRO_MIN);
ok('INTRO_LANG laenger als INTRO_MIN', INTRO_LANG > INTRO_MIN, INTRO_LANG + ' > ' + INTRO_MIN);
ok('Notbremse liegt hinter beiden', INTRO_MAX > INTRO_LANG, INTRO_MAX);

/* ── 2 · Auf dem Vorspann steht nur MOJI mit seiner Kugel ──
   Seit 25.12.2026 ohne Ladebalken, Glanz und Lichtschein: die Kugel ist
   die Ladeanzeige. MOJI liegt in Lagen, damit sich jede fuer sich bewegt. */
{
const wrap = document.querySelector('#splash .mark-wrap');
ok('MOJI liegt im Vorspann', !!wrap && !!wrap.querySelector('#mark-logo'));
ok('In zwei Lagen: Leib und Gesicht', !!wrap.querySelector('#mark-logo > #sp-leib') && !!wrap.querySelector('#mark-logo > #sp-gesicht'));
ok('Die Kugel gibt es vor ihm', !!wrap.querySelector(':scope > .sp-kugel.vorn#sp-kugel'));
ok('Und hinter ihm', !!wrap.querySelector(':scope > .sp-kugel.hinten#sp-hinten'));
ok('Beides steht im gesicherten Markup', INTRO_HTML.indexOf('sp-kugel') > -1 && INTRO_HTML.indexOf('sp-gesicht') > -1);
ok('Kein Ladebalken mehr', !document.querySelector('.sp-lade, #sp-bar'));
ok('Kein Glanz und kein Lichtschein mehr', !document.querySelector('.mark-glanz, .mark-licht'));
}
ok('Erst der Hintergrund, dann der Punkt', LOGO_AB > 0 && LOGO_AB < 300, LOGO_AB);
ok('Die Kugel laeuft erst los, wenn MOJI steht und schaut', UMLAUF_AB >= 780, UMLAUF_AB);
/* Bei einem schnellen Start sieht man genau eine Runde — sie muss vor dem
   Zusammenziehen zu Ende sein. */
ok('Eine ganze Runde passt vor den Gruss',
   LOGO_AB + UMLAUF_AB + UMLAUF * UMLAUF_ZUG <= INTRO_MIN - SAMMELN + 40,
   (LOGO_AB + UMLAUF_AB + UMLAUF * UMLAUF_ZUG) + ' <= ' + (INTRO_MIN - SAMMELN + 40));
ok('Und vor den Flug zur Anmeldung',
   LOGO_AB + UMLAUF_AB + UMLAUF * UMLAUF_ZUG <= INTRO_LANG);
ok('Zwischen zwei Runden rastet sie kurz', UMLAUF_ZUG > .5 && UMLAUF_ZUG < 1, UMLAUF_ZUG);
/* Der Vorspann soll ein Moment sein, kein Warten: wer ihn wieder
   verlaengert, faellt hier auf. */
ok('Der Vorspann steht keine zweieinhalb Sekunden', INTRO_LANG < 2500, INTRO_LANG);

/* ── 2b · Die Bahn der Kugel ── */
{
const bahn = spBahn(1), wo = b => { const z = b.transform.split(/[(,)]/).map(parseFloat).filter(n => !isNaN(n)); return { x:z[0], y:z[1], s:z[2] }; };
const v = bahn.vorn.map(wo), n = bahn.vorn.length - 1;
ok('Die Runde beginnt und endet an ihrem Platz',
   [v[0], v[n]].every(q => Math.abs(q.x - SP_RAST.x) < 1 && Math.abs(q.y - SP_RAST.y) < 1),
   JSON.stringify([v[0], v[n]]));
ok('In ihrer eigenen Groesse', Math.abs(v[0].s - 1) < .001 && Math.abs(v[n].s - 1) < .001);
const mitte = bahn.vorn.filter(b => wo(b).y < -80 && Math.abs(wo(b).x) < 200);
ok('Hinter MOJI ist die vordere Kugel nicht zu sehen', mitte.length > 3 && mitte.every(b => b.opacity === 0), mitte.length);
ok('Und dort ist sie kleiner', mitte.every(b => wo(b).s < 1));
const vor = bahn.vorn.filter(b => b.opacity === 1 && Math.abs(wo(b).x) < 120);
ok('Vor MOJI ist sie groesser', vor.length > 3 && vor.every(b => wo(b).s > 1), vor.length);
/* Die Kugel ist mit Rand 77,5 Einheiten hoch vom Mittelpunkt, der Mund
   endet bei 250 von 473, also 14 unter der Mitte. */
ok('Und bleibt unter dem Mund', vor.every(b => wo(b).y - 77.5 * wo(b).s > 14),
   Math.min.apply(null, vor.map(b => wo(b).y - 77.5 * wo(b).s)).toFixed(1));
ok('Sie ist nie ganz weg: vorn oder hinten ist immer eine zu sehen',
   bahn.vorn.every((b, i) => b.opacity + bahn.hinten[i].opacity >= 1));
ok('Beim Wechsel sind fuer ein Bild beide da',
   bahn.vorn.some((b, i) => b.opacity + bahn.hinten[i].opacity === 2));
ok('Nur transform und opacity bewegen sich',
   bahn.vorn.concat(bahn.hinten, bahn.blick, bahn.leib).every(b => Object.keys(b).every(k => ['offset','transform','opacity'].indexOf(k) > -1)));
ok('In der Rast schaut MOJI geradeaus', wo(bahn.blick[n]).x === 0 && wo(bahn.blick[n]).y === 0, bahn.blick[n].transform);
}

/* ── 3 · playIntro zeichnet MOJI neu ── */
ME = null;
playIntro();
ok('Vorspann laeuft', window.__introLaeuft === true);
ok('Der Leib ist gezeichnet', !!document.querySelector('#sp-leib svg path'));
ok('Er traegt zwei Augen und einen Mund', document.querySelectorAll('#sp-gesicht .sp-auge').length === 2
   && !!document.querySelector('#sp-gesicht .mj-m1'));
ok('Im selben Mass wie die Figur', document.querySelector('#sp-leib svg').getAttribute('viewBox') === '0 0 578 473');
ok('Dieselbe Zeichnung wie in der Registrierung', mjBild().indexOf(MJ_AUGE_L) > -1 && mjBild().indexOf(MJ_MUND) > -1);
ok('Die Farben dazu stehen bereit', !!document.getElementById('mj-farben') && document.querySelectorAll('#mj-farben').length === 1);
ok('Noch kein Ende gesetzt', !window.__introEnde, window.__introEnde);
/* jsdom hat keine Web Animations: dort steht MOJI einfach da. */
ok('Ohne Web Animations laeuft keine Runde', (spUmlauf(), _spLauf.length === 0));
ok('Und nichts zieht sich zusammen', introSammeln() === false);
ok('Und nichts fliegt', introFlug() === false && !document.body.classList.contains('mojiflug'));

/* ── 3c · Weihnachtszeit (seit 01.12.2026, zwei Fristen seit 25.12.2026) ──
   Der Schmuck geht um Mitternacht zum 24., der Schnee bleibt bis zum
   7. Jaenner. Die Pruefungen nennen ihre Tage selbst, damit sie zu jeder
   Jahreszeit dasselbe sagen. */
ok('Der Schmuck beginnt am 1. Dezember',
   weihnachtszeit(new Date(2026, 11, 1, 0, 0)) && !weihnachtszeit(new Date(2026, 10, 30, 23, 59)));
ok('Am 23. Dezember haengt er bis Mitternacht', weihnachtszeit(new Date(2026, 11, 23, 23, 59)));
ok('Am 24. um 0 Uhr ist er weg', !weihnachtszeit(new Date(2026, 11, 24, 0, 0)));
ok('Auch zu Silvester und danach traegt MOJI keine Muetze',
   !weihnachtszeit(new Date(2026, 11, 31, 12)) && !weihnachtszeit(new Date(2027, 0, 3, 12)));
ok('Es schneit ab dem 1. Dezember',
   schneezeit(new Date(2026, 11, 1, 0, 0)) && !schneezeit(new Date(2026, 10, 30, 23, 59)));
ok('Und ueber die Feiertage weiter',
   schneezeit(new Date(2026, 11, 24, 0, 0)) && schneezeit(new Date(2026, 11, 31, 12)) && schneezeit(new Date(2027, 0, 1, 12)));
ok('Bis einschliesslich 7. Jaenner',
   schneezeit(new Date(2027, 0, 7, 23, 59)) && !schneezeit(new Date(2027, 0, 8, 0, 0)));
ok('Jedes Jahr wieder',
   weihnachtszeit(new Date(2031, 11, 15, 12)) && !weihnachtszeit(new Date(2031, 6, 15, 12))
   && schneezeit(new Date(2032, 0, 5, 12)) && !schneezeit(new Date(2031, 6, 15, 12)));
ok('Die Seite weiss, ob es schneit', document.body.classList.contains('schneit') === schneezeit());
ok('Zurueck kommt, ob geschmueckt ist', weihnachtPruefen() === weihnachtszeit());
ok('Die Seite traegt den Vermerk genau dann',
   document.body.classList.contains('weihnacht') === weihnachtszeit());
ok('Die Muetze sitzt im Maennchen', !!document.querySelector('#splash .mark-logo .mark-muetze'));
ok('Im selben Mass wie das Maennchen',
   document.querySelector('#splash .mark-muetze').getAttribute('viewBox') === '0 0 578 473');
ok('Muetze und Kette stehen im gesicherten Markup',
   INTRO_HTML.indexOf('mark-muetze') > -1 && INTRO_HTML.indexOf('sp-lichter') > -1);
var lkHost = document.createElement('div');
lichterkette(lkHost);
var lkGlas = lkHost.querySelectorAll('.lk-glas');
ok('Die Lichterkette hat ihre Birnen', lkGlas.length >= 9, lkGlas.length);
ok('In fuenf Farben, jede mit Hof', lkHost.querySelectorAll('radialGradient').length === 5);
ok('Jede Birne kennt ihren Platz beim Angehen',
   lkGlas.length > 0 && lkGlas[lkGlas.length - 1].parentNode.style.getPropertyValue('--i') === String(lkGlas.length - 1));
ok('Ein Draht traegt sie', !!lkHost.querySelector('path.lk-draht'));
ok('Es gibt eine Leinwand fuer den Schnee', !!document.getElementById('schnee'));
ok('Ohne Zeichenflaeche schneit es nicht, und nichts bricht', schneeAn(true) === false && SCHNEE.an === false);
ok('Ausserhalb des Kalenders schneit es nicht', (schneeAn(false), SCHNEE.an === false));

/* ── 3b · Der Punkt wartet auf den Hintergrund ── */
ok('MOJI ist noch verdeckt', !document.getElementById('mark-wrap').classList.contains('da'));
playIntro();
ok('Ein neuer Durchlauf zeichnet ihn wieder', !!document.querySelector('#sp-leib svg') && !document.getElementById('mark-wrap').classList.contains('da'));

/* ── 4 · Ohne Anmeldung die lange Fassung ──
   Gemessen wird der gemerkte Endzeitpunkt. Frueher lief diese Pruefung
   ueber die Dauer des letzten Balkenzugs — ein Umweg, der mit dem
   Balken weggefallen ist. Lang heisst seit 25.12.2026 nur noch ein
   Wimpernschlag mehr: der Flug zur Anmeldeseite zaehlt ja dazu. */
introAppSteht();
var langRest = window.__introEnde - window.__introStart;
ok('Ohne Anmeldung: rund INTRO_LANG',
   Math.abs(langRest - INTRO_LANG) < 250, langRest + ' ms');
endIntro();

/* ── 5 · Angemeldet die kuerzere Fassung ── */
playIntro();
ME = { vorname: 'Test', nachname: 'Fall', dob: '1990-01-01' };
introAppSteht();
var kurzRest = window.__introEnde - window.__introStart;
ok('Angemeldet: kuerzer als ohne Anmeldung', kurzRest < langRest,
   kurzRest + ' ms < ' + langRest + ' ms');
ok('Angemeldet: rund INTRO_MIN', Math.abs(kurzRest - INTRO_MIN) < 250, kurzRest + ' ms');

/* ── 6 · Zweimal melden aendert nichts ── */
var vorher = window.__introEnde;
introAppSteht();
ok('Zweite Meldung laesst das Ende in Ruhe', window.__introEnde === vorher);

/* ── 7 · Der Gruss wartet, statt sich darueberzulegen ── */
var hallo = document.querySelector('#hallo');
var sp = document.querySelector('#splash');
hallo.classList.remove('on','weg','ab','neu');
zeigeGruss('an');
ok('Waehrend des Vorspanns liegt kein Profilbild oben', !hallo.classList.contains('on'));
ok('Der Gruss steht in der Schlange', _nachIntro.length === 1, _nachIntro.length);

/* ── 8 · Uebergabe: der Gruss kommt sofort, der Vorspann bleibt stehen ──
   Frueher blendete der Vorspann erst ganz aus, gab dabei den Kalender frei
   und der Gruss legte sich danach wieder darueber. Genau diese Luecke
   wird hier ausgeschlossen. */
endIntro();
ok('Der Gruss ist sofort da', hallo.classList.contains('on'), 'Klassen: ' + hallo.className);
ok('Der Vorspann blendet dabei NICHT aus', !sp.classList.contains('done'));
ok('Der Vorspann steht noch', sp.style.display !== 'none', sp.style.display || '(leer)');
ok('Der Vorspann ist als Uebergabe vermerkt', sp.dataset.uebergabe === '1');
ok('Schlange ist leer', _nachIntro.length === 0, _nachIntro.length);
ok('Vorspann gilt als aus', window.__introLaeuft === false);
/* Seit 26.09.2026: die App kommt erst hoch, wenn der Gruss deckt. Der
   Vorspann ist durchsichtig — sofort freigegeben, schienen Kalender und
   Leiste durch den noch halb aufgeblendeten Gruss. */
ok('Die App wartet, bis der Gruss deckt', !document.querySelector('#app').classList.contains('on'));
ok('Die Leiste bleibt so lange versteckt', document.body.classList.contains('locked'));
ok('Und das Warten ist nicht kuerzer als das Aufblenden', UEBERGABE >= GRUSS_REIN,
   UEBERGABE + ' >= ' + GRUSS_REIN);

window.__WEITER = function(){
  ok('Danach kommt die App darunter hoch', document.querySelector('#app').classList.contains('on'));
  ok('Und die Leiste ist frei', !document.body.classList.contains('locked'));
  ok('Vorspann ist danach abgeraeumt', sp.style.display === 'none', sp.style.display);
  ok('Uebergabe-Vermerk ist weg', !sp.dataset.uebergabe);
  ok('Der Gruss liegt immer noch oben', hallo.classList.contains('on'));

  /* ── 9 · Ohne Gruss der normale Weg: ausblenden, App freigeben ── */
  playIntro();
  ok('playIntro raeumt den Uebergabe-Vermerk weg', !sp.dataset.uebergabe);
  ME = null;
  introAppSteht();
  endIntro();
  ok('Ohne Gruss blendet der Vorspann aus', sp.classList.contains('done'));
  ok('Ohne Flug blendet der ganze Schirm', !sp.classList.contains('fliegt'));
  ok('Ausblenden dauert INTRO_WEG', INTRO_WEG >= 900, INTRO_WEG);
  ok('Der Gruss blendet mindestens so lang aus wie frueher', GRUSS_WEG >= 560, GRUSS_WEG);
  ok('Der Flug ist kuerzer als das Ausblenden', INTRO_FLUG < INTRO_WEG, INTRO_FLUG);
  ok('Uebergabe ist kuerzer als das Ausblenden', UEBERGABE < INTRO_WEG,
     UEBERGABE + ' < ' + INTRO_WEG);

  /* ── 10 · Die Kopfleiste wartet auf den freien Schirm ──
     Das Tier rutscht nach unten und die rote Zahl poppt auf. Frueher
     lief das stur 4,5 s nach dem Betreten — also genau hinter dem
     Gruss, und niemand sah es. */
  var echtPfNeu = window.pfNeu;
  window.pfNeu = function(){ return [{ id:'x' }]; };
  ME = { vorname:'Test', nachname:'Fall', dob:'1990-01-01' };
  var w = document.querySelector('#avwrap');
  playIntro();
  zaehlerAnlauf();
  ok('Waehrend des Vorspanns keine Meldung', !w.classList.contains('meldung'));
  ok('Der Anlauf steht in der Warteschlange', _wennFrei.length === 1, _wennFrei.length);
  var hallo2 = document.querySelector('#hallo');
  hallo2.classList.add('on');
  endIntro();
  /* Der Vorspann raeumt sich erst nach INTRO_WEG ab. Hier geht es um die
     zweite Sperre — den Gruss —, also den Vorspann von Hand beenden. */
  window.__introLaeuft = false;
  schirmPruefen();
  ok('Mit dem Gruss oben gilt der Schirm als belegt', schirmBelegt());
  ok('Und der Anlauf wartet weiter', _wennFrei.length === 1, _wennFrei.length);
  hallo2.classList.remove('on');
  schirmPruefen();
  ok('Schirm frei -> Warteschlange geleert', _wennFrei.length === 0);
  ok('Der Atemzug laeuft noch', !w.classList.contains('meldung'));
  ok('Atemzug ist kurz genug zum Wahrnehmen', ZAEHLER_ATEM <= 1000, ZAEHLER_ATEM);

  setTimeout(function(){
    ok('Nach dem Atemzug ist die Meldung da', w.classList.contains('meldung'),
       'Klassen: ' + w.className);

    /* ── 11 · Anmelden: erst der Vorhang, dann der Wechsel ──
       Frueher: enterApp(); zeigeHallo(); — also Kalender aufbauen und
       ihn dann zudecken. Man sah ihn kurz aufblitzen, und der Anlauf
       der Kopfleiste lief hinter dem Gruss ab, weil der Schirm zum
       Zeitpunkt von enterApp() noch frei war. */
    _wennFrei = [];
    w.classList.remove('meldung');
    /* Vollstaendig normalisiert: enterApp() rechnet Urlaub, Konten und
       Kalender durch — ein halbes Profil bricht dabei ab. */
    ME = normalize({ id:'t2', vorname:'Test', nachname:'Fall', dob:'1990-01-01' });
    loginScreen();
    var hallo3 = document.querySelector('#hallo');
    hallo3.classList.remove('on','weg','ab','neu');
    ok('Vor dem Anmelden steht die Anmeldeseite',
       document.querySelector('#v-login').classList.contains('on'));

    appBetreten(true);
    ok('Der Gruss ist sofort oben', hallo3.classList.contains('on'));
    ok('Die Ansicht hat NOCH nicht gewechselt',
       !document.querySelector('#v-cal').classList.contains('on'));
    ok('Und die Kopfleiste laeuft noch nicht an', !w.classList.contains('meldung'));

    setTimeout(function(){
      ok('Unter dem deckenden Gruss wechselt die Ansicht',
         document.querySelector('#v-cal').classList.contains('on'));
      ok('Der Anlauf der Kopfleiste steht jetzt an', _wennFrei.length === 1, _wennFrei.length);

      /* ── 12 · Waehrend des Vorspanns bleibt die alte Reihenfolge ──
         Sonst meldete go() dem Vorspann nie, dass der Start durch ist,
         und er stuende bis zur Notbremse. */
      _wennFrei = [];
      hallo3.classList.remove('on','weg','ab','neu');
      playIntro();
      loginScreen();
      appBetreten(true);
      ok('Bei laufendem Vorspann wechselt die Ansicht sofort',
         document.querySelector('#v-cal').classList.contains('on'));
      ok('Und der Vorspann weiss, dass der Start durch ist', _appSteht === true);
      endIntro();

      window.pfNeu = echtPfNeu;
      ME = null;
      window.__FERTIG = true;
    }, GRUSS_REIN + 250);
  }, ZAEHLER_ATEM + 300);
};
setTimeout(window.__WEITER, UEBERGABE + 400);
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

setTimeout(() => {
  const E = dom.window.__E || [];
  /* Abmelden laesst sich hier nicht durchspielen — signOut() ginge ins
     Netz. Geprueft wird deshalb am Quelltext, dass der sichtbare Teil
     hinter der Uhr liegt, die den Gruss decken laesst. */
  const roh = fs.readFileSync(DATEI, 'utf8');
  [['Abmelden wartet, bis der Gruss deckt', /const gedeckt = wait\(GRUSS_REIN\);/],
   ['Und wechselt die Seite erst danach', /await gedeckt;[\s\S]{0,400}loginScreen\(\);/],
   ['GRUSS_REIN passt zu halloRein', (roh) => {
     const c = /\.hallo\.on \.hallo-grund\{animation:halloRein \.(\d+)s/.exec(roh), j = /const GRUSS_REIN = (\d+);/.exec(roh);
     return !!c && !!j && +j[1] >= +c[1] * 10 && +j[1] <= +c[1] * 10 + 60; }],
   ['Und nirgends sonst blendet der Grund langsamer', (roh) => (roh.match(/halloRein \./g) || []).length === 2],
   /* ─── 25.12.2026: Alles kommt aus einem Punkt ─── */
   ['MOJI erscheint erst mit dem Vermerk', /\.mark-wrap\{[^}]*visibility:hidden\}\s*\.mark-wrap\.da\{visibility:visible\}/],
   ['Der Punkt federt auf und wird zur Kugel', /@keyframes spPunkt\{\s*0%\{transform:translate\(0,0\) scale\(0\)[\s\S]{0,420}100%\{transform:translate\(calc\(-209 \* var\(--u\)\),calc\(-47\.5 \* var\(--u\)\)\) scale\(1\)\}/],
   ['Ihr Platz im CSS ist der aus dem Skript', /const SP_RAST = \{ x:-209, y:-47\.5 \}/],
   ['MOJI waechst aus ihm heraus', /@keyframes spWachs\{from\{transform:scale\(0\) rotate\(-14deg\)\}\}/],
   ['Und macht erst dann die Augen auf', /\.mark-wrap\.da \.sp-auge\{animation:spAugen \.2s \.58s/],
   ['Die Federkurve hat einen Ersatz fuer alte Browser', /--feder:cubic-bezier\([^)]*\)[\s\S]*?@supports[^{]*linear\(/],
   ['Beim Zusammenziehen nie auf null — von dort springt der Browser', (roh) => {
     const f = /function introSammeln\(\)\{[\s\S]*?\n\}/.exec(roh);
     return !!f && f[0].indexOf("scale(.02)'") > -1 && f[0].indexOf("scale(0)'") === -1; }],
   ['Der Punkt des Vorspanns ist so gross wie der des Grusses', (roh) => {
     const k = /translate\(0,0\) scale\((\.\d+)\)', opacity:1/.exec(roh), b = /@keyframes bildAuf\{from\{transform:scale\((\.\d+)\)/.exec(roh);
     /* Kugel 155 von 578 Einheiten bei 164 px, Bild 124 px */
     return !!k && !!b && Math.abs(+k[1] * 155 / 578 * 164 - +b[1] * 124) < 2; }],
   ['Bei der Uebergabe verschwindet er im selben Bild', /#splash\[data-uebergabe\] \.mark-wrap\{visibility:hidden\}/],
   ['Der Vorspann blendet nur ab — kein Vergroessern, keine Unschaerfe',
    /@keyframes splashOut\{to\{opacity:0;visibility:hidden\}\}/],
   ['Fliegt MOJI, blendet der Schirm nicht dazu', /#splash\.done\.fliegt\{animation:none\}/],
   ['Solange er fliegt, ist sein Platz leer', /body\.mojiflug \.ein \.ms-logo, body\.mojiflug section\.view\.on \.mj\{opacity:0\}/],
   ['Und die Figur in der Registrierung haelt still', /body\.mojiflug \.mj \*\{animation:none !important\}/],
   ['Der Text dort kommt erst nach der Landung', /body\.mojiflug \.fn-innen > :not\(\.mj\)\{opacity:0;transition:none\}/],
   ['Nach dem Flug ist der Platz wieder frei', (roh) => (roh.match(/classList\.remove\('mojiflug'\)/g) || []).length >= 3],
   ['Im Vorspann wird nichts weichgezeichnet', (roh) => {
     const a = roh.indexOf('/* ─── Alles kommt aus einem Punkt'), b = roh.indexOf('/* ═══ WEIHNACHTSZEIT', a);
     return a > -1 && b > a && !/filter\s*:/.test(roh.slice(a, b)); }],
   ['Seine Bewegungen fassen nur transform und opacity an', (roh) => {
     const k = roh.match(/@keyframes (?:sp[A-Z]|mojiW|einK)[A-Za-z]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g) || [];
     return k.length >= 6 && k.every(x => !/[{;](?:width|height|top|left|margin|filter|box-shadow)\s*:/.test(x)); }],
   ['Weniger Bewegung: MOJI steht einfach da',
    /prefers-reduced-motion:reduce\)\{\s*\.mark-wrap\.da \.sp-kugel\.vorn, \.mark-wrap\.da \.mark-logo, \.mark-wrap\.da \.sp-auge,/],
   ['Und keine Runde, kein Flug', /function spKann\(el\)\{ return !!el && typeof el\.animate === 'function' && !schneeRuhig\(\); \}/],
   ['Vom Ladebalken ist nichts geblieben', (roh) => !/sp-lade|spurGlanz|BALKEN_|balkenZug/.test(roh)],
   /* ─── 01.12.2026: Weihnachtszeit ─── */
   ['Die Muetze erscheint nur in der Weihnachtszeit', /body\.weihnacht \.mark-muetze\{display:block\}/],
   ['Der Schnee haengt an seiner eigenen Frist', /classList\.contains\('schneit'\)/],
   ['Die Lichterkette ebenso', /body\.weihnacht \.sp-lichter\{display:block\}/],
   ['Die Kette wird beim Start gebaut', /if\(weihnachtPruefen\(\)\) lichterkette\(\$\('#sp-lichter'\)\);/],
   ['Es schneit nur im Kalender', /schneeAn\(id === 'v-cal'\)/],
   ['Waehrend des Vorspanns schneit es nicht', /body\.locked #schnee\{opacity:0\}/],
   ['Der Schnee liegt unter Leiste, Menue und Blaettern', /#schnee\{position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;/],
   ['Der Schnee kennt alle drei Fassungsbloecke', (roh) => (roh.match(/--schnee:/g) || []).length === 3],
   ['Ohne Schmuck bleibt die Muetze verborgen', (roh) => /\.mark-muetze\{[^}]*display:none/.test(roh) && !/\.mark-logo svg\{/.test(roh)],
   ['Ruhige Geraete: kein Fallen, kein Funkeln, kein Schnee',
    /\.mark-wrap\.da \.mark-muetze, \.sp-lichter\{animation:none\}[\s\S]{0,140}#schnee\{display:none\}/],
   ['Im Hintergrund faellt kein Schnee', /if\(document\.hidden\)\{ schneeAn\(false\); return; \}/],
   /* ─── 20.09.2026: Milchglas ohne Schliere ──────────────────────
      Ein Verlauf im Grund und ein ueberall gleich starker
      Weichzeichner passen nicht zusammen: unten sieht man durch eine
      fast ungetoente, aber kraeftig verwaschene Schicht, darunter ist
      der Inhalt gestochen scharf. Die Leiste liest sich dann als
      Schliere, und was darin sitzt, steht halb drin. */
   ['Die Kopfleiste traegt eine gleichmaessige Toenung',
    /\.topbar\{position:sticky[\s\S]{0,240}background:rgba\(var\(--s-tief\),\.78\);/],
   ['Auch am Handy, wo sie duenner ist',
    /\.topbar\{background:rgba\(var\(--s-tief\),\.72\)\}/],
   ['Und nirgends mehr einen Verlauf', (roh) => !/\.topbar\{[^}]*linear-gradient/.test(roh)],
   /* Die beiden Leisten, die absichtlich auslaufen, tragen dafuer gar
      keinen Weichzeichner mehr — der Verlauf allein reicht. */
   ['Die Fusszeile laeuft aus, ohne zu verwaschen',
    (roh) => /\.fabbar\{[\s\S]{0,400}rgba\(var\(--s-tief\),\.94\) 42%\)\}/.test(roh)
             && !/\.fabbar\{[\s\S]{0,400}backdrop-filter/.test(roh)],
   /* Die klebende Knopfzeile der Dienstzeiten ist seit 25.12.2026 eine
      Leiste wie die unten: flaechig, also ohne Schliere. */
   ['Und die Leiste zum Speichern ist flaechig',
    (roh) => /\.uleiste\{[^}]*background:rgba\(var\(--s-hoch\),\.92\)/.test(roh) && !/\.uleiste\{[^}]*gradient/.test(roh)]
  ].forEach(([n, re]) => {
    const gut = (typeof re === 'function') ? re(roh) : re.test(roh);
    E.push({ n, ok: gut, z: gut ? '' : 'fehlt' });
  });
  [['Und holt sich dafuer keine Datei', roh.indexOf('lebenHolen') < 0],
   ['Keine zweite Kachelgroesse im Vorspann', roh.indexOf('.mark-logo.lebt') < 0],
   ['Und kein preload im Kopf', roh.indexOf('rel="preload"') < 0]
  ].forEach(([n, gut]) => E.push({ n, ok: gut, z: gut ? '' : 'steht noch drin' }));
  /* Im Vorspann-Markup darf nichts davon mehr vorkommen. */
  const splash = (roh.match(/<div id="splash"[\s\S]*?\n<\/div>/) || [''])[0];
  [['Keine Unterzeile im Vorspann', splash.indexOf('subline') < 0],
   ['Keine Wortmarke im Vorspann',  splash.indexOf('mark-wort') < 0],
   ['Kein Balken im Vorspann',      splash.indexOf('sp-lade') < 0],
   ['Kein Bild, das erst laden muss', splash.length > 0 && splash.indexOf('<img') < 0],
   ['Die Kugel steht zweimal da',   (splash.match(/class="sp-kugel /g) || []).length === 2]
  ].forEach(([n, gut]) => E.push({ n, ok: gut, z: gut ? '' : 'siehe #splash' }));
  let schlecht = 0;
  console.log('');
  E.forEach(e => {
    if (!e.ok) schlecht++;
    console.log((e.ok ? '  ok   ' : '  FEHL ') + e.n + (e.ok || !e.z ? '' : '  → ' + e.z));
  });
  console.log('');
  console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
  process.exit(schlecht || !dom.window.__FERTIG ? 1 : 0);
}, 6200);
