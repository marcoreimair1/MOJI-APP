/* Testlauf: Alle Pop-ups — Blaetter, Rueckfragen, Meldungen, neue Version
   und Geburtstag.

   Seit 26.12.2026 haben sie eine gemeinsame Form und einen gemeinsamen Weg
   auf und zu (popAuf, popZu). Geprueft wird, dass jedes diesen Weg nimmt,
   dass man ueberall wieder hinauskommt (Kreuz, Grund, Escape) und dass
   Meldungen nur dann einen Haken tragen, wenn etwas geklappt hat. */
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
function esc27(){ document.dispatchEvent(new window.KeyboardEvent('keydown', { key:'Escape', bubbles:true })); }
function el(id){ return document.getElementById(id); }
function offen(id){ return popOffen(el(id)); }
/* Raeumt sofort ab, ohne auf die Bewegung zu warten. */
function weg(){ document.querySelectorAll('.sheet,.pkbar,.geb').forEach(function(x){ clearTimeout(x._popZu); x.classList.remove('on','zu'); });
  document.body.classList.remove('locked'); }

ME = normalize({ id:'t', vorname:'Mia', nachname:'Sommer', dob:'1999-09-15', av:3 });
enterApp();
CAL.y = 2026; CAL.m = 8; renderCal();

/* ── 1 · Jedes Blatt und jede Rueckfrage hat dieselben Teile ── */
var blaetter = ['sheet','vsheet','gsheet','pfsheet'], fragen = ['hrbar','zabar','pkbar','sab','serbar','neuv'];
blaetter.forEach(function(id){
  var b = el(id), k = b.querySelector('.sheet-card');
  ok(id + ': Griff, Kopf, Kreuz und ein Teil, der rollt',
     k.querySelector('.sheet-grab .grip') && k.querySelector('.shead h3') && k.querySelector('.shead .pop-zu') && k.querySelector('.sroll'));
  ok(id + ': fuer Vorlesegeraete ein Dialog mit Namen',
     k.getAttribute('role') === 'dialog' && k.getAttribute('aria-modal') === 'true' && !!el(k.getAttribute('aria-labelledby')));
  ok(id + ': das Kreuz sagt, was es tut', k.querySelector('.pop-zu').getAttribute('aria-label') === 'Schließen');
});
fragen.forEach(function(id){
  var b = el(id), k = b.querySelector('.pkbar-in');
  ok(id + ': MOJI, eine Karte und eine Frage',
     k.querySelector('.pkbar-moji .mj') && k.querySelector('.pkbar-k .pkbar-b'));
  ok(id + ': ein Dialog mit Namen',
     k.getAttribute('role') === 'dialog' && k.getAttribute('aria-modal') === 'true' && !!el(k.getAttribute('aria-labelledby')));
});

/* ── 2 · Auf und zu ── */
pfAuf();
ok('Offen heisst offen', offen('pfsheet') && el('pfsheet').getAttribute('aria-hidden') === 'false');
tipp(document.querySelector('#pfsheet .pop-zu svg'));
ok('Das Kreuz schliesst, auch mitten aufs Zeichen getippt', !offen('pfsheet'));
ok('Es gleitet hinaus, statt zu verschwinden',
   el('pfsheet').classList.contains('on') && el('pfsheet').classList.contains('zu'));
ok('Und ist fuer Vorlesegeraete schon weg', el('pfsheet').getAttribute('aria-hidden') === 'true');
pfAuf();
ok('Mittendrin wieder geoeffnet bleibt es offen', offen('pfsheet'));
tipp(document.querySelector('#pfsheet .sheet-bd'));
ok('Ein Tipp daneben schliesst', !offen('pfsheet'));
weg();
gkAuf(); tipp(document.querySelector('#gsheet .sheet-bd'));
ok('Getraenkekarte: ein Tipp daneben schliesst', !offen('gsheet') && el('gsheet').classList.contains('zu'));
weg();
verlaufAuf(); tipp(document.querySelector('#vsheet .pop-zu'));
ok('Verlauf: das Kreuz schliesst', !offen('vsheet') && el('vsheet').classList.contains('zu'));
weg();
verlaufAuf(); el('vsheet').querySelector('.sheet-card').classList.add('weg'); verlaufZu();
ok('Mit dem Finger hinausgeworfen ist es sofort zu', !el('vsheet').classList.contains('on'));
el('vsheet').querySelector('.sheet-card').classList.remove('weg');
var mm = window.matchMedia;
window.matchMedia = function(q){ return { matches: q.indexOf('reduced-motion') > 0, addEventListener:function(){}, removeEventListener:function(){} }; };
hrBarAuf(); hrBarZu();
ok('Wer es ruhig mag, wartet auf keine Bewegung', !el('hrbar').classList.contains('on'));
window.matchMedia = mm;

/* ── 3 · Escape schliesst immer nur das Oberste ── */
ME.events['2026-09-14'] = { t:'urlaub', s:'full', text:'', aw:false, ser:'x' };
ME.events['2026-09-15'] = { t:'urlaub', s:'full', text:'', aw:false, ser:'x' };
openSheet(2026, 8, 14);
tipp(el('sh-del'));
ok('Serie: gefragt wird ueber dem Tagesblatt', offen('serbar') && offen('sheet'));
esc27();
ok('Escape nimmt zuerst die Frage weg', !offen('serbar') && offen('sheet'));
esc27();
ok('Dann das Blatt', !offen('sheet'));
weg();
ok('Ist nichts offen, meldet es das', popEscape() === false);

/* ── 4 · Rueckfragen: links bleibt alles, rechts passiert etwas ── */
hrBarAuf();
ok('Verwerfen ist rot, Behalten nicht', el('hrbar-ja').classList.contains('rot')
   && !document.querySelector('#hrbar .pkbar-no').classList.contains('rot'));
ok('MOJI bangt um deine Aenderungen', document.querySelector('#hrbar .mj').classList.contains('bang'));
tipp(document.querySelector('#hrbar .pkbar-no'));
ok('Und nicht mehr, wenn du bleibst', !document.querySelector('#hrbar .mj').classList.contains('bang') && !offen('hrbar'));
weg();
zaAbbrechenFragen();
ok('Beim Aussteigen ist Weitermachen der Hauptweg',
   document.querySelector('#zabar .pkbar-ja').hasAttribute('data-zazu') && el('zabar-ja').classList.contains('pkbar-no'));
tipp(document.querySelector('#zabar .pkbar-hg'));
ok('Ein Tipp daneben heisst auch hier bleiben', !offen('zabar'));
weg();
openSheet(2026, 8, 14); tipp(el('sh-del'));
ok('Serie: die Frage nennt Art und Anzahl', el('ser-b').textContent === 'Urlaub zurücksetzen?' && el('ser-alle').textContent === 'Alle 2 Tage',
   el('ser-b').textContent + ' ' + el('ser-alle').textContent);
ok('Beide Knoepfe loeschen etwas, also gibt es ein Kreuz', !!document.querySelector('#serbar .pop-zu'));
tipp(document.querySelector('#serbar .pop-zu svg'));
ok('Das Kreuz laesst alles, wie es war', !offen('serbar') && offen('sheet') && !!ME.events['2026-09-14'] && !!ME.events['2026-09-15']);
weg();

/* ── 5 · Dienstzeiten: seit wann? ── */
DRAFT = JSON.parse(JSON.stringify(ME.sched)); DRAFT.days = DRAFT.days || {}; sabAuf();
ok('Zwei gleich schwere Antworten', document.querySelectorAll('#sab-schritt1 button').length === 2 && !document.querySelector('#sab-schritt1 .pkbar-ja'));
ok('Schon immer oder ab einem Datum', el('sab-korr').querySelector('b').textContent === 'Schon immer'
   && el('sab-wechsel').querySelector('b').textContent === 'Ab einem Datum');
ok('Die Kacheln sagen, was mit alten Monaten passiert', /alte Monate/.test(el('sab-korr').textContent) && /Alte Monate bleiben/.test(el('sab-wechsel').textContent));
tipp(el('sab-wechsel'));
ok('Dann das Datum', !el('sab-schritt2').hidden && el('sab-schritt1').hidden && el('sab-b').textContent === 'Ab welchem Tag?');
ok('Mit einem Vorschlag', /^\\d{4}-\\d{2}-\\d{2}$/.test(el('sab-ab').value), el('sab-ab').value);
ok('MOJI wechselt von der Uhr zum Kalender', el('sab-mj').dataset.pose === 'plan');
tipp(el('sab-zurueck'));
ok('Zurueck fuehrt zur Frage', !el('sab-schritt1').hidden && el('sab-mj').dataset.pose === 'uhr');
tipp(document.querySelector('#sab .pop-zu svg'));
ok('Und das Kreuz hinaus', !offen('sab'));
weg(); DRAFT = null;

/* ── 6 · Meldungen: der Haken nur, wenn etwas geklappt hat ── */
var t = el('toast');
toast('Gespeichert');
ok('Geklappt: Haken', !t.classList.contains('nein') && !t.classList.contains('tipp') && el('toast-z').innerHTML.indexOf(TOAST_ZEICHEN.gut) > 0);
toast('Speichern nicht möglich', false, 'nein');
ok('Nicht geklappt: Ausrufezeichen', t.classList.contains('nein') && el('toast-z').innerHTML.indexOf(TOAST_ZEICHEN.nein) > 0);
toast('Heute hast du schon einen geschickt', false, 'tipp');
ok('Ein Hinweis: weder Haken noch Fehler', t.classList.contains('tipp') && !t.classList.contains('nein'));
toast('Fertig');
ok('Die naechste faengt wieder von vorne an', !t.classList.contains('tipp') && !t.classList.contains('nein'));
ok('Vorgelesen wird sie auch', t.getAttribute('role') === 'status');
toast('Bleibt', true);
ok('Eine, die bleibt, laesst sich antippen', t.classList.contains('klickbar'));
t.classList.remove('on');

/* ── 7 · Postfach ── */
ME.gelesen = []; pfAuf();
ok('Es beginnt bei der Liste, mit Alle gelesen', !el('pfcard').classList.contains('brief') && !!el('pf-alle'));
tipp(document.querySelector('#pf-liste .pfh'));
ok('Ein Tipp auf die grosse Karte oeffnet den Brief', el('pfcard').classList.contains('brief') && !!_pfOffen);
ok('Zurueck ist erreichbar, die Liste nicht', !el('pf-rueck').inert && el('pf-liste').inert);
popEscape();
ok('Escape fuehrt zuerst zur Liste', offen('pfsheet') && !el('pfcard').classList.contains('brief') && el('pf-rueck').inert);
popEscape();
ok('Und dann hinaus', !offen('pfsheet'));
weg(); pfAuf(); pfLies(NACHRICHTEN[0].id); pfZu(); weg(); pfAuf();
ok('Wieder geoeffnet beginnt es wieder bei der Liste', !el('pfcard').classList.contains('brief') && _pfOffen === null);
tipp(el('pf-alle'));
ok('Alles gelesen: kein Knopf mehr, der nichts tut', !el('pf-alle') && el('pf-sub').textContent === 'Alles gelesen');
ok('Keine grosse Karte mehr, alle in einer Liste', !document.querySelector('#pf-liste .pfh') && document.querySelectorAll('#pf-liste .pfg-k').length === 1);
/* Seitwaerts gehoert der Finger dem Wisch zurueck, nach unten dem Blatt. */
function finger(ziel, art, x, y){ var e = new window.Event(art, { bubbles:true, cancelable:true });
  e.touches = art === 'touchend' ? [] : [{ clientX:x, clientY:y }]; ziel.dispatchEvent(e); }
pfLies(NACHRICHTEN[0].id);
var text = document.querySelector('#pf-brief .pft p');
finger(text, 'touchstart', 60, 300); finger(text, 'touchmove', 90, 304); finger(text, 'touchmove', 190, 330);
ok('Ein Wisch nach rechts zieht den Brief, nicht das Blatt',
   el('pf-brief').style.transform.indexOf('translateX(130px)') === 0 && el('pfcard').style.transform === '', el('pf-brief').style.transform + '/' + el('pfcard').style.transform);
finger(text, 'touchend');
el('pf-brief').style.transform = el('pf-brief').style.transition = '';
finger(text, 'touchstart', 60, 300); finger(text, 'touchmove', 62, 330); finger(text, 'touchmove', 64, 360);
ok('Nach unten zieht es das Blatt', el('pfcard').style.transform.indexOf('translateY(60px)') === 0, el('pfcard').style.transform);
finger(text, 'touchend'); if(window.__pfReset) window.__pfReset();
pfListe();
weg();
var alle = alleNachrichten; alleNachrichten = function(){ return []; };
malPostfach();
ok('Ein leeres Postfach ist klein und zeigt MOJI', el('pfcard').classList.contains('leer') && !!document.querySelector('#pf-liste .mj'));
alleNachrichten = alle; malPostfach();
ok('Mit Nachrichten steht es wieder auf voller Hoehe', !el('pfcard').classList.contains('leer'));

/* ── 8 · Geburtstag ── */
feiern(15);
ok('Die Feier nennt nur den Vornamen', el('geb-name').textContent === 'Mia');
ok('Und Alter und Tag in einem Satz', el('geb-age').textContent === '27 Jahre am 15. September. Schön, dass es dich gibt.', el('geb-age').textContent);
tipp(el('geb-close'));
ok('Danke blendet sie aus', !offen('geb') && el('geb').classList.contains('zu') && !document.body.classList.contains('locked'));
weg();

/* ── 9 · Neue Version ── */
neuZeigen();
ok('Neue Version: ein Knopf', offen('neuv') && document.querySelectorAll('#neuv button').length === 1 && el('neuv-sub').textContent === 'Jetzt laden');
esc27();
ok('Escape schiebt sie nicht weg', offen('neuv'));
tipp(document.querySelector('#neuv .pkbar-hg'));
ok('Ein Tipp irgendwo laedt', el('neuv').classList.contains('laedt') && el('neuv-sub').textContent === 'Wird geladen …');
weg();

pfAuf(); pfZu();
setTimeout(function(){
  ok('Nach dem Hinausgleiten ist es ganz weg', !el('pfsheet').classList.contains('on') && !el('pfsheet').classList.contains('zu'));
  window.__FERTIG = true;
}, 420);
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

/* ── Und im Quelltext ── */
const css = roh.slice(roh.indexOf('<style>'), roh.indexOf('</style>')).replace(/\/\*[\s\S]*?\*\//g, '');
const regeln = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim(), m[2]]);
const vonPop = regeln.filter(([w]) => /\.sheet|\.pkbar|\.neuv|\.geb\b|\.toast/.test(w));

setTimeout(() => {
  const E = dom.window.__E || [];
  [['Hinter keinem Pop-up verschwimmt die App', vonPop.length > 60 && !vonPop.some(([, r]) => /blur\(/.test(r))],
   ['Eine Form fuer beide: dieselbe Rundung, dieselbe Flaeche', /\.sheet-card,\.pkbar-k\{border-radius:34px;background:var\(--pop-flaeche\);/.test(roh)],
   ['Oben bleibt Platz fuer die Statusleiste', /--pop-o:max\(var\(--oben\), 14px\);/.test(roh)],
   ['Am Tablet stehen sie in der Mitte', /@media\(min-width:700px\) and \(min-height:640px\)\{\s*\n\s*\.sheet-card,\.pkbar-in\{top:50%;/.test(roh)],
   ['Weniger Bewegung: nichts faehrt', /@media \(prefers-reduced-motion:reduce\)\{\s*\n\s*\.sheet-bd,\.pkbar-hg,\.sheet-card,\.pkbar-in,/.test(roh)],
   ['Jedes geht ueber denselben Weg auf', !/\$\('#(sheet|vsheet|gsheet|pfsheet|pkbar|serbar|sab|hrbar|zabar|neuv|geb)'\)\.classList\.add\('on'\)/.test(roh)],
   ['Und ueber denselben wieder zu', !/\$\('#(sheet|vsheet|gsheet|pfsheet|pkbar|serbar|sab|hrbar|zabar)'\)\.classList\.remove\('on'\)/.test(roh)],
   ['Kein „nicht möglich" mit Haken', !/toast\('[^']*(nicht möglich|nicht geklappt|fehlgeschlagen|leider nicht)[^']*'\)/.test(roh)],
   ['Kein PK_FEHLER mit Haken', !/toast\(PK_FEHLER\)/.test(roh)],
   ['Alte Formen sind weg', !/rsheet|qsheet|blurhalt|sheet-actions|neuv-karte/.test(roh)]
  ].forEach(([n, b]) => E.push({ n, ok: !!b, z: b ? '' : 'fehlt' }));

  let schlecht = 0;
  console.log('');
  E.forEach(e => {
    if (!e.ok) schlecht++;
    console.log((e.ok ? '  ok   ' : '  FEHL ') + e.n + (e.ok || !e.z ? '' : '  → ' + e.z));
  });
  /* Bricht der Ablauf mittendrin ab, soll man es lesen und nicht nur an
     der kleineren Zahl merken. */
  if (!dom.window.__FERTIG) console.log('  FEHL Der Ablauf ist nicht bis zum Ende gekommen  → nach „' + ((E.filter(e => e.z !== 'fehlt').pop() || {}).n || 'nichts') + '"');
  console.log('');
  console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
  process.exit(schlecht || !dom.window.__FERTIG ? 1 : 0);
}, 1300);
