/* Testlauf: einmalige Frage nach der Monats-Erinnerung.
   Lädt index.html in jsdom, spielt die Zustände durch und prüft.
   Ohne ?desktop=1 — dann ist AM_HANDY false, boot() kehrt sofort zurück
   und es wird nichts aus der Cloud geladen. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

/* Zu pruefen ist index.html im Projekt — oder, als Argument
   uebergeben, eine andere Fassung. Nach jedem Push ist das die
   heruntergeladene Datei von moji-app.at. */
const DATEI = process.argv[2] || path.join(__dirname, '..', 'index.html');

const HTML = fs.readFileSync(DATEI, 'utf8');

const vc = new VirtualConsole();          /* Rauschen aus: canvas, video, CDN */
vc.on('jsdomError', () => {});
vc.on('error', () => {});
vc.on('warn', () => {});

const dom = new JSDOM(HTML, {
  url: 'https://moji-app.at/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});

const pruef = `
window.__E = [];
function ok(name, bedingung, zusatz){
  window.__E.push({ name: name, ok: !!bedingung, zusatz: zusatz === undefined ? '' : String(zusatz) });
}

/* ── 0 · Sicherheit: nie in einer angemeldeten Sitzung rechnen ── */
ok('Abgemeldet (UID === null)', UID === null, 'UID=' + UID);

/* ── 1 · normalize: altes Profil bekommt mailGefragt = false ── */
const alt = normalize({ id:'pTest1', vorname:'Alt', nachname:'Profil', dob:'1990-01-01' });
ok('normalize setzt mailGefragt = false', alt.mailGefragt === false, alt.mailGefragt);
ok('normalize setzt mailOk = false',      alt.mailOk === false,      alt.mailOk);

/* Ein Profil, das schon geantwortet hat, wird nicht zurückgesetzt */
const schon = normalize({ id:'pTest2', vorname:'Schon', dob:'1990-01-01', mailGefragt:true, mailOk:true });
ok('normalize lässt mailGefragt = true stehen', schon.mailGefragt === true);
ok('normalize lässt mailOk = true stehen',      schon.mailOk === true);

/* ── 2 · erinFrageNoetig: die vier Bedingungen ── */
CLOUD_ON = true; UID = 'test-uid'; MAIL = 'test@moji-app.at';
ME = normalize({ id:'pTest3', vorname:'Frage', dob:'1990-01-01' });
ok('Altes Profil wird gefragt', erinFrageNoetig() === true);

ME.mailOk = true;
ok('Wer schon zugestimmt hat, wird nicht gefragt', erinFrageNoetig() === false);

ME.mailOk = false; ME.mailGefragt = true;
ok('Wer schon geantwortet hat, wird nicht gefragt', erinFrageNoetig() === false);

ME.mailGefragt = false;
MAIL = '';
ok('Ohne Adresse wird nicht gefragt', erinFrageNoetig() === false);
MAIL = 'test@moji-app.at';

CLOUD_ON = false;
ok('Ohne Cloud wird nicht gefragt', erinFrageNoetig() === false);
CLOUD_ON = true;

const merkeME = ME; ME = null;
ok('Ohne Profil wird nicht gefragt', erinFrageNoetig() === false);
ME = merkeME;

/* ── 3 · Die Ansicht ── */
ok('Ansicht v-erinask vorhanden',  !!document.getElementById('v-erinask'));
ok('Knopf Ja vorhanden',           !!document.getElementById('erin-ask-ja'));
ok('Knopf Nein vorhanden',         !!document.getElementById('erin-ask-no'));
ok('Platzhalter Adresse vorhanden',!!document.getElementById('erin-ask-mail'));

/* Beide Knöpfe sind echte Knöpfe, keiner ist ein Textlink */
const bJa = document.getElementById('erin-ask-ja');
const bNo = document.getElementById('erin-ask-no');
/* Seit 25.12.2026 auf derselben Buehne wie der Weg: zwei Knoepfe gleicher
   Groesse, das Nein genauso gut zu treffen wie das Ja. */
ok('Ja-Knopf ist ein grosser Knopf',   bJa.classList.contains('einb'), bJa.className);
ok('Nein-Knopf ist genauso gross', bNo.classList.contains('einb') && bNo.parentNode === bJa.parentNode, bNo.className);
ok('Nein-Knopf ist kein linkbtn', !bNo.classList.contains('linkbtn'), bNo.className);

/* ── 4 · askErinnerung zeigt die Ansicht und trägt die Adresse ein ── */
let weiterGelaufen = 0;
ME.mailGefragt = false; ME.mailOk = false;
askErinnerung(() => { weiterGelaufen++; });
ok('Ansicht wird gezeigt', document.getElementById('v-erinask').classList.contains('on'));
ok('weiter() läuft noch nicht', weiterGelaufen === 0, weiterGelaufen);
ok('Adresse steht in der Ansicht',
   document.getElementById('erin-ask-mail').textContent === 'test@moji-app.at',
   document.getElementById('erin-ask-mail').textContent);

/* ── 5 · Ja drücken ── */
bJa.dispatchEvent(new window.Event('click', { bubbles:true }));
ok('Ja setzt mailOk',           ME.mailOk === true,      ME.mailOk);
ok('Ja setzt mailGefragt',      ME.mailGefragt === true, ME.mailGefragt);
ok('Ja läuft weiter',           weiterGelaufen === 1,    weiterGelaufen);

/* ── 6 · Nein drücken, frisches Profil ── */
ME = normalize({ id:'pTest4', vorname:'Nein', dob:'1990-01-01' });
weiterGelaufen = 0;
askErinnerung(() => { weiterGelaufen++; });
bNo.dispatchEvent(new window.Event('click', { bubbles:true }));
ok('Nein lässt mailOk aus',     ME.mailOk === false,     ME.mailOk);
ok('Nein setzt mailGefragt',    ME.mailGefragt === true, ME.mailGefragt);
ok('Nein läuft weiter',         weiterGelaufen === 1,    weiterGelaufen);

/* ── 7 · Zweites Mal wird durchgereicht, ohne Ansicht ── */
weiterGelaufen = 0;
askErinnerung(() => { weiterGelaufen++; });
ok('Beim zweiten Mal keine Frage mehr', weiterGelaufen === 1, weiterGelaufen);

/* ── 8 · Postfach-Nachricht ── */
const neu = NACHRICHTEN.filter(n => n.id === 'erinnerung-2026-09');
ok('Nachricht angelegt', neu.length === 1);
ok('Nachricht nutzt die Glocke', neu[0] && neu[0].art === 'glocke', neu[0] && neu[0].art);
ok('Glocke ist in POST_ZEICHEN definiert', !!POST_ZEICHEN['glocke']);
const kennungen = NACHRICHTEN.map(n => n.id);
ok('Keine doppelten Kennungen', new Set(kennungen).size === kennungen.length, kennungen.join(', '));

/* ── 8b · Das Postfach: Liste und Brief ──
   Seit 26.12.2026 zwei Ebenen. Zuerst steht immer die Liste da, die
   neueste ungelesene gross, und ein Tipp holt den Brief darueber. */
ME = normalize({ id:'pPost', vorname:'Post', dob:'1990-01-01' });
ME.gelesen = [];
const sicht = s => document.querySelector(s), alleSicht = s => document.querySelectorAll(s);
const antippen = (el, art) => el.dispatchEvent(new window.MouseEvent(art || 'click', { bubbles:true }));
_pfOffen = null;
malPostfach();
ok('Je Nachricht ein Eintrag', alleSicht('#pf-liste [data-pf]').length === NACHRICHTEN.length, alleSicht('#pf-liste [data-pf]').length);
ok('Die neueste steht gross oben', sicht('#pf-liste .pfh').dataset.pf === NACHRICHTEN[0].id, sicht('#pf-liste .pfh').dataset.pf);
ok('Nur eine ist gross', alleSicht('#pf-liste .pfh').length === 1);
ok('Beim Oeffnen gilt noch nichts als gelesen', ME.gelesen.length === 0);
ok('Und kein Brief liegt darueber', !document.getElementById('pfcard').classList.contains('brief') && document.getElementById('pf-brief').inert === true);
ok('Ungelesene tragen den Punkt', alleSicht('#pf-liste .pfz.neu .pfz-p').length === NACHRICHTEN.length - 1);
ok('Die Vorschau zeigt keine Marken und Sternchen',
   sicht('#pf-liste').textContent.indexOf('[[') < 0 && sicht('#pf-liste').textContent.indexOf('*') < 0);
ok('Die Zahl oben stimmt', document.getElementById('pf-sub').textContent === NACHRICHTEN.length + ' neue Nachrichten',
   document.getElementById('pf-sub').textContent);
antippen(sicht('#pf-liste .pfz'));
ok('Ein Tipp holt den Brief', _pfOffen === NACHRICHTEN[1].id && document.getElementById('pfcard').classList.contains('brief'), _pfOffen);
ok('Und vermerkt ihn, nur ihn', ME.gelesen.join() === NACHRICHTEN[1].id, ME.gelesen.join());
ok('Die Liste dahinter nimmt nichts an', document.getElementById('pf-liste').inert === true && document.getElementById('pf-brief').inert === false);
ok('Der Titel steht im Brief', sicht('#pf-brief .pfn h4').textContent === NACHRICHTEN[1].titel, sicht('#pf-brief .pfn h4').textContent);
antippen(document.getElementById('pf-rueck'));
ok('Zurueck fuehrt zur Liste', _pfOffen === null && !document.getElementById('pfcard').classList.contains('brief'));
ok('Dort steht er jetzt bei den gelesenen, ohne Punkt',
   !!sicht('#pf-liste .pfz.gelesen[data-pf="' + NACHRICHTEN[1].id + '"]') && !sicht('#pf-liste .pfz.gelesen .pfz-p'));
ok('Und die Zahl ist um eins kleiner',
   document.getElementById('pf-sub').textContent === (NACHRICHTEN.length - 1) + ' neue Nachrichten');
ok('Jede Nachricht hat Zeichen, Farbe und Pose',
   NACHRICHTEN.every(n => POST_ZEICHEN[n.art] && POST_ART[n.art] && POST_ART[n.art].length === 2));

/* ── 8b1 · MOJI ist jetzt Beta ── */
const beta = NACHRICHTEN[0];
ok('Die Post zur Beta steht ganz oben', beta.id === 'beta-2026-12' && beta.titel === 'MOJI ist jetzt Beta', beta.id);
ok('Sie nennt beide Namen', beta.text.indexOf('Early Release') > -1 && beta.text.indexOf('Beta') > -1);
pfLies(beta.id);
ok('Die Tafel traegt beide Seiten',
   sicht('#pf-brief .taf-v').textContent === 'Early Release' && sicht('#pf-brief .taf-h').textContent === 'Beta');
ok('MOJI haelt sie, mit Partyhut', sicht('#pf-brief .pfb-beta .mj').dataset.pose === 'hut' && !!sicht('#pf-brief .pfb-beta .mj svg'));
ok('Acht Bereiche, jeder mit Bild und Liste',
   alleSicht('#pf-brief .nhk').length === 8 && Array.from(alleSicht('#pf-brief .nhk')).every(k => k.querySelector('.nhk-b').children.length && k.querySelectorAll('li').length > 2));
ok('Die Zahl im Text ist die Zahl der Zeilen',
   alleSicht('#pf-brief .nhk li').length === NEU_ZAHL && sicht('#pf-brief .pft').textContent.indexOf(NEU_ZAHL + ' Dinge') > -1, NEU_ZAHL);
ok('Keine Zeile doppelt', new Set(NEUHEITEN.map(k => k.p).flat()).size === NEU_ZAHL);
ok('Der Jahresrueckblick ist aus und wird nicht versprochen', JSON.stringify(NEUHEITEN).toLowerCase().indexOf('blick auf') < 0 && JSON.stringify(NEUHEITEN).indexOf('Jahresr') < 0);
ok('Ohne IntersectionObserver stehen die Bilder fertig da', alleSicht('#pf-brief .nhk.da').length === 8);
antippen(sicht('#pf-brief .nh-kal .nhk-b'));
ok('Ein Tipp spielt ein Bild noch einmal', sicht('#pf-brief .nh-kal').classList.contains('da'));
antippen(sicht('#pf-brief .pfb-beta'));
ok('Und die Tafel klappt noch einmal um', sicht('#pf-brief .pfb-beta').classList.contains('los'));
ok('Unterschrieben hat MOJI', sicht('#pf-brief .pfgr').textContent === 'Dein MOJI');
ok('Neben der Version steht Beta', sicht('.mfoot .mbeta').textContent === 'Beta' && document.getElementById('m-stand').textContent.indexOf('Version') === 0);

/* ── 8b2 · Die Bubble Teas erklaert ── */
const bt = NACHRICHTEN.filter(n => n.id === 'bubble-tea-2026-09')[0];
ok('Die Tee-Nachricht liegt im Postfach', !!bt);
ok('Und steht gleich unter der Beta', NACHRICHTEN[1] === bt, NACHRICHTEN[1].id);
ok('Mit einem Becher als Zeichen', bt.art === 'becher' && !!POST_ZEICHEN.becher, bt.art);
pfLies(bt.id);
const gitter = alleSicht('#pf-brief .teekunde .teek');
ok('Alle zehn Becher stehen darin', gitter.length === 10, gitter.length);
ok('Jeder in seiner Farbe',
   gitter[0].getAttribute('style').indexOf(TEE[0].f) > -1
   && gitter[9].getAttribute('style').indexOf(TEE[9].f) > -1,
   gitter[9].getAttribute('style'));
ok('Und die Marke ist verschwunden', sicht('#pf-brief .pft').textContent.indexOf('[[') < 0);
antippen(gitter[3], 'pointerdown');
ok('Antippen laesst sie auch hier glitzern', gitter[3].classList.contains('glitzer'));
ok('Ube Pop kommt vor',
   bt.text.indexOf('Ube Pop') > -1 && bt.text.indexOf('Yamswurzel') > -1);

/* ── 8c · MOJI stellt sich vor ── */
const vor = NACHRICHTEN.filter(n => n.id === 'moji-stellt-sich-vor-2026-09')[0];
ok('Die Vorstellung liegt im Postfach', !!vor);
ok('Sie steht gleich hinter dem Tee', NACHRICHTEN[2] === vor, NACHRICHTEN[2].id);
pfLies(vor.id);
ok('MOJI steht selbst auf der Buehne und winkt',
   !!sicht('#pf-brief .pfb .mj svg') && sicht('#pf-brief .pfb .mj').dataset.pose === 'winkt');
ok('Aufzaehlungen werden zur Liste', alleSicht('#pf-brief .pft li').length === 5, alleSicht('#pf-brief .pft li').length);
ok('Und Betontes wird fett', alleSicht('#pf-brief .pft li b').length === 5);
ok('Kein Sternchen bleibt im Text stehen', sicht('#pf-brief').textContent.indexOf('*') === -1);
pfLies('umzug-moji-app-at');
ok('Post vom Studio unterschreibt das Studio', sicht('#pf-brief .pfgr').textContent === 'Dein Studio MARU');
pfListe();

/* ── 9 · Der Umschalter im Profilmenü setzt mailGefragt mit ──
   erinUmschalten() wartet 760 ms auf seine Animation, darum asynchron. */
(async function(){
  ME = normalize({ id:'pTest5', vorname:'Menue', dob:'1990-01-01' });
  ok('Vor dem Umschalten steht mailGefragt auf false', ME.mailGefragt === false);
  erinUmschalten();
  await new Promise(r => setTimeout(r, 1100));
  ok('Umschalten setzt mailOk',      ME.mailOk === true,      ME.mailOk);
  ok('Umschalten setzt mailGefragt', ME.mailGefragt === true, ME.mailGefragt);
  ok('Danach wird nicht mehr gefragt', erinFrageNoetig() === false);

  /* ── 10 · Funnel: wer den Funnel durchläuft, gilt als gefragt ──
     sichereProfil() liest die Funnel-Felder direkt aus dem DOM. */
  ME = null; _funnelId = null;
  document.getElementById('in-vn').value = 'Funnel';
  document.getElementById('in-nn').value = 'Person';
  const dobFelder = document.querySelectorAll('[data-dob="ob"] input');
  dobFelder[0].value = '01'; dobFelder[1].value = '01'; dobFelder[2].value = '1990';
  OB.months = new Set(); OB.mailOk = false;
  const p = sichereProfil();
  ok('Funnel legt ein Profil an', !!p, p && p.vorname);
  ok('Funnel setzt mailGefragt', !!p && p.mailGefragt === true, p && p.mailGefragt);
  ok('Funnel lässt mailOk ohne Häkchen aus', !!p && p.mailOk === false, p && p.mailOk);

  /* Ohne Cloud zeigt der Funnel kein Häkchen — dann wurde auch nichts gefragt */
  CLOUD_ON = false; ME = null; _funnelId = null;
  const p2 = sichereProfil();
  ok('Ohne Cloud bleibt mailGefragt false', !!p2 && p2.mailGefragt === false, p2 && p2.mailGefragt);
  CLOUD_ON = true;

  window.__FERTIG = true;
})();
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

/* Der asynchrone Teil braucht gut eine Sekunde — abwarten, nicht raten. */
(async function(){
  const bis = Date.now() + 8000;
  while (!dom.window.__FERTIG && Date.now() < bis) {
    await new Promise(r => setTimeout(r, 100));
  }
  if (!dom.window.__FERTIG) {
    console.log('\n  FEHL  Testlauf wurde nicht fertig — der asynchrone Teil hängt.');
    process.exit(1);
  }

  const E = dom.window.__E || [];
  let schlecht = 0;
  console.log('');
  E.forEach(e => {
    if (!e.ok) schlecht++;
    console.log((e.ok ? '  ok   ' : '  FEHL ') + e.name + (e.ok || !e.zusatz ? '' : '  → ' + e.zusatz));
  });
  console.log('');
  console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
  process.exit(schlecht ? 1 : 0);
})();
