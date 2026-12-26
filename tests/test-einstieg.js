/* Testlauf: Einstieg und Funnel.

   Geprueft wird der Weg von der ersten Sekunde bis zum Kalender:
   Startbildschirm, die zwei Blaetter fuer Adresse und Code, die
   Sperre von 60 Sekunden beim erneuten Senden und der Weg ins Profil
   samt Erinnerung, Face ID und Arbeitszeiten.

   Ohne ?desktop=1 — dann ist AM_HANDY false, boot() kehrt sofort
   zurueck und es wird nichts aus der Cloud geladen.                  */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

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
const el = id => document.getElementById(id);

/* ── 0 · Sicherheit ── */
ok('Abgemeldet (UID === null)', UID === null, 'UID=' + UID);

/* ── 1 · Der Startbildschirm steht im Markup ── */
ok('Einstieg vorhanden',            !!el('lg-start'));
ok('Fassungsschalter vorhanden',    !!el('lg-fassung'));
ok('Sonne und Mond liegen darin',   !!document.querySelector('#lg-fassung .fa-sonne')
                                 && !!document.querySelector('#lg-fassung .fa-mond'));
ok('Face-ID-Knopf vorhanden',       !!el('ein-pk'));
ok('Anmelden oder registrieren',    !!el('ein-mail'));
ok('Blatt fuer die Adresse',        !!el('lg-mailstep'));
ok('Blatt fuer den Code',           !!el('lg-codestep'));

/* Was weg ist, muss weg bleiben — sonst kommt die alte Werbeseite zurueck. */
ok('Keine Musterbilder mehr',       document.querySelectorAll('.wfeat').length === 0);
ok('Kein Weichenbalken mehr',       !el('lg-bar'));
ok('Kein Kartenkarussell mehr',     !el('feat-track'));
ok('Keine A4-Vorschau mehr',        !el('pdfprev'));
ok('Kein Haekchen-Kaestchen mehr',  !el('mailok'));
ok('Keine Arbeitsort-Seite mehr',   !el('go-ort'));

/* ── 2 · loginScreen mit Cloud zeigt den Einstieg ── */
CLOUD_ON = true; PASSKEY = true;
loginScreen();
ok('Einstieg ist an',        el('lg-start').classList.contains('on'));
ok('Oertlicher Weg ist aus', el('lg-local').style.display === 'none', el('lg-local').style.display);
ok('Face ID wird gezeigt',   el('ein-pk').style.display === 'flex', el('ein-pk').style.display);
ok('Ohne Kopfleiste',        document.body.classList.contains('nobar'));

/* Ohne Passkey-Unterstuetzung bleibt der Knopf weg */
PASSKEY = false; loginScreen();
ok('Ohne Passkey kein Face ID', el('ein-pk').style.display === 'none', el('ein-pk').style.display);
PASSKEY = true;

/* ── 3 · Ohne Cloud der oertliche Weg, mit Kopfleiste ── */
CLOUD_ON = false; loginScreen();
ok('Ohne Cloud: Einstieg aus',   !el('lg-start').classList.contains('on'));
ok('Ohne Cloud: oertlich an',    el('lg-local').style.display === 'block');
ok('Ohne Cloud: Kopfleiste da',  !document.body.classList.contains('nobar'));
CLOUD_ON = true; loginScreen();

/* ── 4 · Die Blaetter gehen auf und zu ── */
blattAuf('lg-mailstep');
ok('Blatt Adresse offen',   el('lg-mailstep').classList.contains('on'));
ok('Seite ist gesperrt',    document.body.classList.contains('locked'));
ok('Der Einstieg tritt zurueck', document.body.classList.contains('blattoffen'));
/* Zugehen laeuft ueber eine Bewegung — direkt danach steht es noch da
   und traegt den Vermerk dafuer. */
blattZu('lg-mailstep');
ok('Es geht nicht ruckartig zu', el('lg-mailstep').classList.contains('raus')
   && el('lg-mailstep').classList.contains('on'));
blattZu('lg-mailstep', true);
ok('Blatt Adresse zu',      !el('lg-mailstep').classList.contains('on'));
ok('Sperre wieder weg',     !document.body.classList.contains('locked'));
ok('Und der Einstieg steht wieder', !document.body.classList.contains('blattoffen'));

/* ── 5 · Adresse pruefen, bevor irgendetwas rausgeht ── */
let gesendet = 0, letzteAdresse = '';
sb = { auth: { signInWithOtp: async o => { gesendet++; letzteAdresse = o.email; return { data:{}, error:null }; } } };
blattAuf('lg-mailstep');
el('lg-mail').value = 'keine-adresse';
el('lg-mail').dispatchEvent(new Event('input'));
ok('Weiter bleibt gesperrt', el('lg-send').disabled === true);
weiterZumCode();
ok('Nichts verschickt',      gesendet === 0, gesendet);
ok('Fehler steht da',        el('lg-err2').classList.contains('da'));
ok('Blatt Code bleibt zu',   !el('lg-codestep').classList.contains('on'));

el('lg-mail').value = 'anna@example.org';
el('lg-mail').dispatchEvent(new Event('input'));
ok('Weiter wird frei',       el('lg-send').disabled === false);

/* ── 6 · Der Uebergang steht sofort, die Mail geht daneben raus ── */
weiterZumCode();
ok('Blatt Code offen',       el('lg-codestep').classList.contains('on'));
ok('Blatt Adresse zu',       !el('lg-mailstep').classList.contains('on'));
/* Die Karte wird nicht neu aufgezogen — nur der Inhalt blaettert weiter. */
ok('Es blaettert, statt neu aufzuziehen', el('lg-codestep').classList.contains('weiter'));
ok('Und zwar nach vorn',     !el('lg-codestep').classList.contains('rueck'));
ok('Adresse steht im Text',  el('lg-sent-t').textContent === 'anna@example.org', el('lg-sent-t').textContent);
/* Seit 15.09.2026: der Hinweis auf den Spam-Ordner. Mails von einem
   neuen Absender landen dort oft beim ersten Mal, und wer das nicht
   weiss, haelt die Anmeldung fuer kaputt. */
ok('Der Spam-Ordner wird erwaehnt',
   !!el('lg-spam') && el('lg-spam').textContent.indexOf('Spam-Ordner') > -1,
   el('lg-spam') && el('lg-spam').textContent.trim().slice(0, 40));
/* Zwischen Eingabe und „erneut senden": davor waere er Beiwerk, danach
   fande ihn niemand mehr. */
ok('Und zwar vor dem erneuten Senden',
   el('lg-spam').nextElementSibling === el('lg-again')
   && el('lg-spam').previousElementSibling === el('lg-otp-go'),
   el('lg-spam').nextElementSibling && el('lg-spam').nextElementSibling.id);
ok('Code-Feld hat den Fokus', document.activeElement === el('lg-otp'),
   document.activeElement && document.activeElement.id);

/* ── 7 · Sechzig Sekunden Ruhe ── */
ok('Erneut senden gesperrt',  el('lg-again').disabled === true);
ok('Sekunden stehen im Knopf', /Erneut senden in \\d+ s/.test(el('lg-again').textContent),
   el('lg-again').textContent);
ok('Sperre liegt bei rund 60 s', /in (59|60) s/.test(el('lg-again').textContent),
   el('lg-again').textContent);
el('lg-again').click();
ok('Gesperrter Knopf schickt nichts', gesendet === 1, gesendet);
cooldownStopp();
ok('Nach Ablauf wieder frei',  el('lg-again').disabled === false);
ok('Und traegt wieder den Text', el('lg-again').textContent === 'E-Mail erneut senden',
   el('lg-again').textContent);
el('lg-again').click();
ok('Dann geht die zweite Mail', gesendet === 2, gesendet);
ok('An dieselbe Adresse',       letzteAdresse === 'anna@example.org', letzteAdresse);
blattAllesZu();

/* ── 8 · Der Weg ins Profil (neu seit 25.12.2026) ──
   Eine Frage je Bild, der Knopf immer an derselben Stelle. Was kommt,
   sagt fnListe(). Zeitgeber laufen hier nicht mit: nach einem Tipp in
   eine Antwort geht es mit fnVor() weiter, wie es auch der Zeitgeber tut. */
UID = 'uTest'; MAIL = 'anna@example.org';
const wFrage = () => document.querySelector('#fn-innen .fn-szene:not(.geht) .fn-h').textContent;
const wIn    = s => document.querySelector('#fn-innen .fn-szene:not(.geht) ' + s);
const wAlle  = s => Array.from(document.querySelectorAll('#fn-innen .fn-szene:not(.geht) ' + s));
const wWeiter = () => el('ob-next').click();
const wNeben  = () => el('fn-neben').click();
const wZu     = () => el('ob-next').disabled;
const wRad = (k, t) => wIn('.rad[data-rad="' + k + '"]')._dreh(t);
const wStd  = c => { const b = tagBloecke(c); return b.vm + b.nm; };
const wTipp = s => { wIn(s).click(); clearAutos(); };
{
PK_LISTE = [];
obInit(); go('v-onboard');
ok('Der Weg beginnt mit MOJI',  FN.id === 'hallo' && /MOJI/.test(wFrage()), wFrage());
ok('Zurueck ist versteckt',     el('ob-back').classList.contains('weg'));
ok('Es steht genau ein Knopf da', !el('ob-next').hidden && el('fn-neben').hidden);
ok('MOJI ist gezeichnet',       !!el('fn-moji').querySelector('svg'));
ok('Er winkt',                  el('fn-moji').dataset.pose === 'winkt');
ok('Der Weg faengt bei null an', el('fn-weg').getAttribute('aria-valuenow') === '0', el('fn-weg').getAttribute('aria-valuenow'));
ok('Und der Becher ist leer',   el('fn-becher').querySelectorAll('.pl.da').length === 0);
ok('Kein Formularkopf mehr',    !el('ob-step') && !el('ob-bar') && !el('v-zeitassi'));

wWeiter();
ok('Zuerst der Name',           FN.id === 'name' && wFrage() === 'Wie heißt du?', wFrage());
ok('Zurueck ist sichtbar',      !el('ob-back').classList.contains('weg'));
ok('Ohne Namen kein Weiter',    wZu());
ok('Die Felder stehen in der Szene', !!wIn('#in-vn') && !!wIn('#in-nn'));
el('in-vn').value = 'Anna'; el('in-vn').dispatchEvent(new Event('input')); clearAutos();
ok('MOJI gruesst beim Tippen',  wFrage() === 'Hi Anna!', wFrage());
ok('Der Vorname allein reicht nicht', wZu());
el('in-nn').value = 'Muster'; el('in-nn').dispatchEvent(new Event('input')); clearAutos();
ok('Name ist vollstaendig',     stepValid('name') === true && !wZu());
wWeiter();
ok('Dann der Geburtstag',       FN.id === 'geb' && /Geburtstag/.test(wFrage()), wFrage());
ok('Der Name liegt wieder im Lager', el('fn-name').parentNode === el('fn-lager') || !!el('fn-name').closest('.geht'));
const g = document.querySelectorAll('[data-dob="ob"] input');
g[0].value = '31'; g[1].value = '02'; g[2].value = '1994'; dobGetippt(); clearAutos();
ok('Den 31. Februar gibt es nicht', el('dob-echo').textContent === 'Den Tag gibt es nicht.' && wZu(), el('dob-echo').textContent);
g[0].value = '14'; g[1].value = '03'; dobGetippt();
ok('Geburtsdatum gilt',         stepValid('geb') === true && !wZu());
ok('Es steht ausgeschrieben da', el('dob-echo').textContent === '14. März 1994', el('dob-echo').textContent);
ok('MOJI setzt den Hut auf',    el('fn-moji').dataset.pose === 'hut');
ok('Und es geht von selbst weiter', _autoT !== null);
clearAutos();
el('ob-back').click();
ok('Zurueck: der Name steht noch da', FN.id === 'name' && el('in-vn').value === 'Anna' && wFrage() === 'Hi Anna!');
wWeiter(); wWeiter();

/* ── 9 · Erinnerung und Face ID: je eine Frage mit zwei Knoepfen ── */
ok('Jetzt die Erinnerung',      FN.id === 'mail' && /erinnern/.test(wFrage()), FN.id);
ok('Noch hat niemand geantwortet', OB.mailOk === null);
ok('Ja und Nein stehen gleich gross da', !el('fn-neben').hidden && el('fn-neben').classList.contains('einb')
   && el('ob-next').textContent === 'Ja, gern' && el('fn-neben').textContent === 'Nein, danke');
ok('Die Adresse steht dabei',   wIn('.fn-t').textContent.indexOf('anna@example.org') > -1);
wNeben();
ok('Nein heisst nein',          OB.mailOk === false && FN.id === 'face', OB.mailOk + ' ' + FN.id);
el('ob-back').click(); wWeiter();
ok('Umentschieden: Ja gilt',    OB.mailOk === true && FN.id === 'face');
ok('Face ID ist eine eigene Frage', wFrage().indexOf(pkWort()) > -1, wFrage());
ok('Und darf warten',           el('fn-neben').textContent === 'Später');
PK_LISTE = [{ id:'k1' }]; OB.pkHier = true; obPkMalen();
ok('Ist sie eingerichtet, sagt MOJI es', /bereit/.test(wFrage()) && el('fn-neben').hidden, wFrage());
wWeiter();
ok('Dann die Arbeitszeiten',    FN.id === 'plan' && /Arbeitszeiten/.test(wFrage()), wFrage());
ok('Auch sie duerfen warten',   el('fn-neben').textContent === 'Später');

/* Wer schon einen Passkey hat oder kein Konto, wird danach nicht gefragt. */
OB.pkHier = false;
ok('Mit Passkey faellt Face ID weg', fnListe().indexOf('face') < 0, fnListe().join());
const mC = CLOUD_ON, mP = PASSKEY, mU = UID, mM = MAIL;
CLOUD_ON = false; PASSKEY = false; UID = null; MAIL = '';
ok('Ohne Konto keine der beiden Fragen', fnListe().join() === 'hallo,name,geb,plan', fnListe().join());
CLOUD_ON = mC; PASSKEY = mP; UID = mU; MAIL = mM;

/* ── 10 · Jede Woche gleich ── */
ok('Vorgabe traegt Stunden',    weekTotal(OB.sched, 0) > 0, weekTotal(OB.sched, 0));
wWeiter();
ok('Die erste Frage ist die einfachste', FN.id === 'gleich' && wFrage() === 'Ist jede Woche gleich?', wFrage());
ok('Zwei Bilder zur Wahl',      wAlle('[data-gleich]').length === 2 && wAlle('[data-gleich]').every(b => b.querySelectorAll('i').length === 15));
ok('Noch ist nichts gewaehlt',  wAlle('[data-gleich].on').length === 0);
ok('Ein Tipp genuegt, kein Knopf darunter', el('ob-next').hidden && el('fn-neben').hidden);
ok('Ein Kreuz fuehrt jederzeit hinaus', !el('za-zu').hidden);
wTipp('[data-gleich="ja"]');
ok('Gleich: es geht um eine Woche', ZA.wc === 1 && !ZA.wechselt && wIn('[data-gleich="ja"]').classList.contains('on'));
fnVor();
ok('Dann die Tage',             FN.id === 'tage:0' && wAlle('[data-tag]').length === 6, FN.id);
ok('Kein Sonntag',              !wIn('[data-tag="0"]') && !wIn('[data-tag="7"]'));
ok('Kein Tag ist vorgewaehlt',  ZA.tage[0].length === 0 && wZu());
ok('Bei gleichen Wochen steht keine Woche dabei', !wIn('.fn-marke'));
wTipp('[data-viele="5"]');
ok('Mo–Fr mit einem Tipp',      ZA.tage[0].join() === '1,2,3,4,5' && !wZu(), ZA.tage[0].join());
wTipp('[data-tag="3"]');
ok('Ein Tag laesst sich abwaehlen', ZA.tage[0].join() === '1,2,4,5' && wIn('[data-tag="3"]').getAttribute('aria-pressed') === 'false');
wTipp('[data-tag="3"]'); wTipp('[data-tag="6"]');
ok('Und der Samstag dazu',      ZA.tage[0].join() === '1,2,3,4,5,6', ZA.tage[0].join());
wWeiter();
ok('Eine Uhrzeit fuer alle Tage', FN.id === 'zeit:0:w' && wAlle('.rad').length === 2, FN.id + ' ' + wAlle('.rad').length);
ok('Und fuer welche, steht dabei', wIn('.fn-marke').textContent === 'Montag bis Freitag', wIn('.fn-marke').textContent);
ok('Vorgabe 8 bis 17',          ZA.zeit[0].w.von === '08:00' && ZA.zeit[0].w.bis === '17:00');
ok('Die Stunden stehen darueber', wIn('.zl-sum b').textContent === '9', wIn('.zl-sum b').textContent);
wRad('bis', '07:00');
ok('Ende vor Start: MOJI sagt es', wIn('.zh').textContent === 'Das Ende liegt vor dem Start.' && wZu(), wIn('.zh').textContent);
wRad('bis', '18:30');
ok('Richtig gestellt geht es weiter', wIn('.zh').hidden && !wZu() && wIn('.zl-sum b').textContent === '10,5', wIn('.zl-sum b').textContent);
wWeiter();
ok('Erst danach die Pause',     FN.id === 'pause:0:w' && /Pause/.test(wFrage()), FN.id);
ok('Mit einem Vorschlag zu Mittag', ZA.zeit[0].w.pv === '12:00' && ZA.zeit[0].w.pb === '13:00');
ok('Die Pause zaehlt nicht mit', wIn('.zl-sum b').textContent === '9,5', wIn('.zl-sum b').textContent);
wRad('pb', '11:00');
ok('Eine verdrehte Pause faellt auf', !wIn('.zh').hidden && wZu(), wIn('.zh').textContent);
wRad('pb', '13:00'); wWeiter();
ok('Der Samstag wird eigens gefragt', FN.id === 'zeit:0:s' && /Samstag/.test(wFrage()), wFrage());
ok('Mit einer kuerzeren Vorgabe', ZA.zeit[0].s.von === '08:00' && ZA.zeit[0].s.bis === '12:00');
wWeiter();
ok('Vier Stunden brauchen keine Pausenfrage', FN.id === 'check:0', FN.id);

/* Die Uebersicht: alles auf einen Blick, ein Tipp aendert einen Tag. */
ok('Sechs Tage auf einen Blick', wAlle('.zc [data-d]').length === 6);
ok('Und die Stunden der Woche',  wIn('.fn-marke').textContent === '51,5 h pro Woche', wIn('.fn-marke').textContent);
wTipp('[data-d="5"]');
ok('Ein Tipp oeffnet den Tag',  FN.id === 'tag:0:5' && wFrage() === 'Freitag' && wAlle('.rad').length === 4, FN.id);
wRad('bis', '14:00'); wIn('[data-pause]').click();
ok('Die Pause laesst sich dort abschalten', wIn('[data-pause]').getAttribute('aria-pressed') === 'false');
ok('Bis Fertig gilt noch der alte Tag', !ZA.eigen[0][5]);
wWeiter();
ok('Fertig fuehrt zurueck zur Uebersicht', FN.id === 'check:0' && ZA.eigen[0][5].bis === '14:00', FN.id);
ok('Nur der Freitag ist anders', wIn('[data-d="5"] .zc-z').textContent === '8–14' && wIn('[data-d="4"] .zc-z').textContent === '8–18:30',
   wIn('[data-d="5"] .zc-z').textContent + ' ' + wIn('[data-d="4"] .zc-z').textContent);
wTipp('[data-d="1"]'); wNeben();
ok('Ein Tag laesst sich dort freigeben', ZA.tage[0].join() === '2,3,4,5,6' && wAlle('.zc [data-d]').length === 5, ZA.tage[0].join());
wWeiter();
ok('Bei gleichen Wochen fragt niemand nach der Reihenfolge', FN.id === 'fertig', FN.id);
ok('Der Weg ist zu Ende',       el('fn-weg').getAttribute('aria-valuenow') === '100');
ok('Der Becher ist voll',       el('fn-becher').querySelectorAll('.pl.da').length === el('fn-becher').querySelectorAll('.pl').length);
ok('Kein Zurueck mehr',         el('ob-back').classList.contains('weg') && el('za-zu').hidden);
ok('MOJI jubelt',               el('fn-moji').dataset.pose === 'jubel');
const s1 = OB.sched;
ok('Eine Woche im Plan',        s1.weekCount === 1, s1.weekCount);
ok('Dienstag 8–12 und 13–18:30', s1.weeks[0][2].vmFrom === '08:00' && s1.weeks[0][2].vmTo === '12:00'
   && s1.weeks[0][2].nmFrom === '13:00' && s1.weeks[0][2].nmTo === '18:30', JSON.stringify(s1.weeks[0][2]));
ok('Freitag 8–14 ohne Pause',   s1.weeks[0][5].vmFrom === '08:00' && wStd(s1.weeks[0][5]) === 6, wStd(s1.weeks[0][5]));
ok('Samstag nur vormittags',    s1.weeks[0][6].vmOn && s1.weeks[0][6].vmTo === '12:00' && !s1.weeks[0][6].nmOn);
ok('Montag ist frei',           !s1.weeks[0][1].vmOn && !s1.weeks[0][1].nmOn);
ok('Sonntag kommt nicht vor',   s1.weeks[0][0] === undefined);
ok('Die Stunden rechnen sich',  weekTotal(s1, 0) === 38.5, weekTotal(s1, 0));
ok('Die Vorgabe endet um 17 Uhr', defaultWeek()[1].nmTo === '17:00', defaultWeek()[1].nmTo);
}

/* ── 11 · Wochen, die sich abwechseln ──
   Hier lagen die Leute daneben: „Welche Woche ist Woche 1?“ Jetzt heissen
   die Wochen „Diese Woche“ und „Nächste Woche“, mit Datum. */
{
zaNeu(); fnGeh('plan', 'still'); wWeiter();
wTipp('[data-gleich="nein"]'); fnVor();
ok('Wechselt: wie viele Wochen?', FN.id === 'takt' && wAlle('[data-wc]').length === 3, FN.id);
ok('Nichts ist vorgewaehlt',    wAlle('[data-wc].on').length === 0);
wTipp('[data-wc="2"]'); fnVor();
ok('Zwei Wochen gemerkt',       ZA.wc === 2 && ZA.taktDa, ZA.wc);
const marke0 = wIn('.fn-marke').textContent;
ok('Es beginnt mit dieser Woche', /^(Diese|Nächste) Woche/.test(marke0), marke0);
ok('Mit echtem Datum',          marke0.indexOf(zaWocheAb(0).getDate() + '.') > -1, marke0);
ok('Das Wort „Woche 1“ kommt nicht vor', el('v-onboard').textContent.indexOf('Woche 1') < 0 && el('v-onboard').textContent.indexOf('KW') < 0);
ok('Wechselwochen haben ihre Farbe', el('v-onboard').style.getPropertyValue('--zaf') === WOCHENFARBE[0], el('v-onboard').style.getPropertyValue('--zaf'));
wTipp('[data-tag="1"]'); wTipp('[data-tag="2"]'); wTipp('[data-tag="3"]'); wWeiter();
wRad('von', '09:00'); wRad('bis', '18:00'); wWeiter(); wWeiter();
ok('Die erste Woche steht',     FN.id === 'check:0', FN.id);
wWeiter();
ok('Dann die andere Woche',     FN.id === 'tage:1' && wIn('.fn-marke').textContent !== marke0, FN.id);
ok('Mit dem Datum sieben Tage spaeter', wIn('.fn-marke').textContent.indexOf(zaWocheAb(1).getDate() + '.') > -1, wIn('.fn-marke').textContent);
ok('In ihrer eigenen Farbe',    el('v-onboard').style.getPropertyValue('--zaf') === WOCHENFARBE[1]);
wTipp('[data-tag="5"]'); wWeiter();
ok('Die Uhrzeiten uebernimmt sie', ZA.zeit[1].w.von === '09:00' && ZA.zeit[1].w.bis === '18:00', ZA.zeit[1].w.von);
wRad('von', '10:00');
ok('Ohne die erste zu aendern', ZA.zeit[0].w.von === '09:00' && ZA.zeit[1].w.von === '10:00');
wWeiter(); wNeben();
ok('„Keine Pause“ gilt',        ZA.zeit[1].w.pause === false && FN.id === 'check:1', FN.id);
ok('MOJI erinnert an die Pflichtpause', /30 Minuten Pause/.test(wIn('.fn-inhalt').textContent));
wWeiter();
ok('Zum Schluss die Reihenfolge', FN.id === 'folge' && wAlle('.zf [data-w]').length === 4, FN.id);
const reihe = () => wAlle('.zf [data-w]').map(z => z.dataset.w).join('');
ok('Vier Wochen im Wechsel',    reihe() === '0101', reihe());
wNeben();
ok('Ein Tipp tauscht sie',      reihe() === '1010', reihe());
wNeben(); wWeiter();
ok('Zwei Wochen im Plan',       OB.sched.weekCount === 2 && FN.id === 'fertig', OB.sched.weekCount);
ok('Diese Woche ist die erste, die naechste die zweite',
   rhythmusWoche(OB.sched, zaWocheAb(0)) === 0 && rhythmusWoche(OB.sched, zaWocheAb(1)) === 1, OB.sched.offset);
ok('Gezaehlt wird fortlaufend, auch ueber den Jahreswechsel', OB.sched.basis === 'lauf'
   && [0,1,2,3,4,5,6,7].every(k => rhythmusWoche(OB.sched, zaWocheAb(k)) === k % 2));
ok('Woche eins hat drei Tage',  [1,2,3].every(x => OB.sched.weeks[0][x].vmOn) && !OB.sched.weeks[0][5].vmOn && !OB.sched.weeks[0][5].nmOn);
ok('Woche zwei nur den Freitag', OB.sched.weeks[1][5].vmOn && [1,2,3,4,6].every(x => !OB.sched.weeks[1][x].vmOn && !OB.sched.weeks[1][x].nmOn));
ok('Ein langer Tag ohne Pause teilt sich zu Mittag', OB.sched.weeks[1][5].vmTo === '12:00' && OB.sched.weeks[1][5].nmFrom === '12:00');
ok('Und verliert keine Minute', wStd(OB.sched.weeks[1][5]) === 8, wStd(OB.sched.weeks[1][5]));

/* Getauscht uebernommen: diese Woche ist dann die zweite. */
fnGeh('folge', 'still'); wNeben(); wWeiter();
ok('Getauscht gilt im Plan',    rhythmusWoche(OB.sched, zaWocheAb(0)) === 1 && rhythmusWoche(OB.sched, zaWocheAb(1)) === 0, OB.sched.offset);
fnGeh('check:0', 'still');
ok('Beim Zurueckgehen steht das passende Datum dabei', wIn('.fn-marke').textContent.indexOf(zaWocheAb(1).getDate() + '.') > -1, wIn('.fn-marke').textContent);

/* Drei und vier Wochen, jede moegliche Verschiebung. */
let alleRichtig = true;
[2,3,4].forEach(n => { for(let v = 0; v < n; v++){
  ZA.wc = n; ZA.dreh = v; zaUebernehmen();
  for(let k = 0; k < 9; k++) if(rhythmusWoche(OB.sched, zaWocheAb(k)) !== (k + v) % n) alleRichtig = false;
} });
ok('Zwei, drei und vier Wochen landen immer auf der richtigen', alleRichtig);
ZA.wc = 4; ZA.dreh = 0;
ok('Bei vier Wochen zeigt die Vorschau fuenf', (zaFolgeHtml().match(/data-w=/g) || []).length === 5);

/* Eine Woche ganz frei — das gibt es bei Wechseldienst. */
zaNeu(); fnGeh('plan', 'still'); wWeiter(); wTipp('[data-gleich="nein"]'); fnVor(); wTipp('[data-wc="2"]'); fnVor();
wNeben();
ok('Eine freie Woche geht mit einem Tipp', ZA.tage[0].length === 0 && FN.id === 'tage:1', FN.id);
ok('Und wird nicht nach Uhrzeiten gefragt', fnListe().indexOf('zeit:0:w') < 0 && fnListe().indexOf('check:0') < 0);
/* Umentschieden: aus Wechselwochen wird doch eine. */
fnGeh('gleich', 'still'); wTipp('[data-gleich="ja"]');
ok('Doch jede Woche gleich',    ZA.wc === 1 && fnListe().indexOf('takt') < 0 && fnListe().indexOf('folge') < 0, fnListe().join());
}

/* ── 11b · Was nie passieren darf ── */
{
/* Vor und zurueck gehen dieselbe Liste, von jeder Stelle aus. */
zaNeu(); ZA.an = true; ZA.beantwortet = true; ZA.wechselt = true; ZA.taktDa = true; ZA.wc = 3; ZA.bezug = zaBezugMontag();
ZA.tage = [[1,2,3,4,5,6],[2,3],[6],[]];
const l = fnListe(), hin = [], her = [];
fnGeh(l[0], 'still'); for(let i = 1; i < 60 && FN.id !== 'fertig'; i++){ hin.push(FN.id); fnVor(); }
ok('Der laengste Weg laeuft durch', FN.id === 'fertig' && hin.length > 15, hin.length + ' ' + FN.id);
fnGeh('folge', 'still'); for(let i = 1; i < 60 && FN.id !== 'hallo'; i++){ her.push(FN.id); fnRueck(); }
ok('Und genauso zurueck',       FN.id === 'hallo' && her.length > 15, her.length + ' ' + FN.id);
/* Wer von den Arbeitszeiten zurueckgeht, hat beim Namen nichts abzubrechen. */
ok('Das Kreuz gibt es nur bei den Arbeitszeiten', fnListe().every(id => { fnGeh(id, 'still');
  return el('za-zu').hidden === (['hallo','name','geb','mail','face','plan','fertig'].indexOf(id) > -1); }));
ok('Kein Feld ist unterwegs verloren gegangen', document.querySelectorAll('#in-vn').length === 1 && !!el('fn-geb') && el('in-vn').value === 'Anna');
/* Wenig Text: hoechstens acht Woerter je Frage, eine Zeile dazu. */
const lang = [], viel = [];
fnListe().concat(['tag:0:3']).forEach(id => { fnGeh(id, 'still');
  if(wFrage().split(' ').length > 8) lang.push(id + ': ' + wFrage());
  const t = wIn('.fn-t'); if(t){ const k = t.cloneNode(true); k.querySelectorAll('small').forEach(x => x.remove()); if(k.textContent.length > 60) viel.push(id + ': ' + k.textContent.length); } });
ok('Keine Frage ist laenger als acht Woerter', lang.length === 0, lang.join(' | '));
ok('Dazu hoechstens eine kurze Zeile',         viel.length === 0, viel.join(' | '));
/* Jede Szene hat einen Ausgang: den Knopf oder eine Antwort zum Antippen. */
ok('Jede Szene fuehrt weiter',  fnListe().every(id => { fnGeh(id, 'still'); return !el('ob-next').hidden || wAlle('[data-gleich],[data-wc]').length > 0; }));
/* Vorwaerts rollt die Kugel nie zurueck, auch wenn der Weg laenger wird. */
zaNeu(); FN.anteil = 0; fnGeh('plan'); wWeiter(); clearAutos();
const v1 = FN.anteil; wTipp('[data-gleich="nein"]'); fnVor(); const v2 = FN.anteil; wTipp('[data-wc="4"]'); fnVor(); const v3 = FN.anteil;
ok('Der Fortschritt geht nie zurueck', v1 < v2 && v2 < v3, [v1, v2, v3].join(' '));
ok('Die Pausenfrage kommt erst ab mehr als fuenf Stunden',
   zaPauseFragen({ von:'08:00', bis:'13:00' }) === false && zaPauseFragen({ von:'08:00', bis:'13:15' }) === true);
ok('Eine Pause ausserhalb der Arbeitszeit geht nicht',
   zaFehler({ von:'14:00', bis:'20:00', pause:true, pv:'12:00', pb:'13:00' }) !== '' && zaPauseVorschlag({ von:'14:00', bis:'20:00' }).join() === '16:45,17:15',
   zaPauseVorschlag({ von:'14:00', bis:'20:00' }).join());
ok('Nur nachmittags bleibt der Vormittag frei', zaCfg({ von:'14:00', bis:'20:00', pause:false }).vmOn === false
   && wStd(zaCfg({ von:'14:00', bis:'20:00', pause:false })) === 6);
/* Jede denkbare Zeit ergibt genau ihre Stunden, mit und ohne Pause. */
let falsch = 0, gezaehlt = 0;
for(let a = 0; a < ZA_ZEITEN.length; a += 3) for(let b = a + 1; b < ZA_ZEITEN.length; b += 5){
  const z = { von:ZA_ZEITEN[a], bis:ZA_ZEITEN[b], pause:false }, soll = (t2m(z.bis) - t2m(z.von)) / 60; gezaehlt++;
  if(Math.abs(zaStd(z) - soll) > .001) falsch++;
  if(soll > 5){ const p = zaPauseVorschlag(z); z.pause = true; z.pv = p[0]; z.pb = p[1];
    if(zaFehler(z) || Math.abs(zaStd(z) - soll + (t2m(z.pb) - t2m(z.pv)) / 60) > .001) falsch++; }
}
ok('Jede Uhrzeit ergibt genau ihre Stunden', falsch === 0 && gezaehlt > 100, falsch + ' von ' + gezaehlt);
}

/* ── 11c · Die Raeder ── */
ok('Das Rad kennt den Viertelstundentakt', ZA_ZEITEN.length === 80
   && ZA_ZEITEN[0] === '04:00' && ZA_ZEITEN[79] === '23:45',
   ZA_ZEITEN.length + ' ' + ZA_ZEITEN[0] + '…' + ZA_ZEITEN[79]);
ok('Krumme Zeiten rasten ein', ZA_ZEITEN[zaNaechste('08:07')] === '08:00',
   ZA_ZEITEN[zaNaechste('08:07')]);

/* ── 11c1 · Ein ausgeschalteter Abschnitt und seine Zeiten ──
   Das Rad in einem ausgeblendeten Abschnitt hat keinen Kasten und steht
   damit auf Null — und Null ist 04:00. Wer den Nachmittag am naechsten
   Tag wieder einschaltete, sah genau das. */
const probe = { vmOn:true, vmFrom:'08:00', vmTo:'12:00', nmOn:false, nmFrom:'13:00', nmTo:'17:00' };
const kasten = zeitBlock(probe, () => {});
document.body.appendChild(kasten);
ok('Das Rad laesst sich neu richten', typeof kasten.querySelector('.rad')._neu === 'function');
kasten.querySelector('.za-seg[data-seg="nm"] .za-seg-kopf').click();
ok('Einschalten holt die alte Zeit zurueck',
   probe.nmFrom === '13:00' && probe.nmTo === '17:00', probe.nmFrom + '–' + probe.nmTo);
ok('Und nicht den ersten Radeintrag', probe.nmFrom !== ZA_ZEITEN[0], probe.nmFrom);
kasten.remove();

const leer = { vmOn:true, vmFrom:'08:00', vmTo:'12:00', nmOn:false, nmFrom:'', nmTo:'' };
const kasten2 = zeitBlock(leer, () => {});
document.body.appendChild(kasten2);
/* Blosses Ansehen darf nichts schreiben — sonst gaelte im Profilmenue
   schon das Aufklappen als Aenderung. */
ok('Ansehen allein schreibt nichts', leer.nmFrom === '', leer.nmFrom);
kasten2.querySelector('.za-seg[data-seg="nm"] .za-seg-kopf').click();
ok('Erst das Einschalten setzt die Vorgabe',
   leer.nmFrom === '13:00' && leer.nmTo === '17:00', leer.nmFrom + '–' + leer.nmTo);
kasten2.remove();

/* ── 11c2 · Das Kreuz fragt nach, statt sofort zu gehen ── */
zaNeu(); fnGeh('plan', 'still'); wWeiter();
el('za-zu').click();
ok('Die Rueckfrage kommt',    el('zabar').classList.contains('on'));
ok('Und sagt, wo es weitergeht', /Profilmen/.test(el('zabar').textContent));
document.querySelector('#zabar [data-zazu]').click();
ok('Weitermachen laesst alles stehen', FN.id === 'gleich' && el('zabar').getAttribute('aria-hidden') === 'true', FN.id);

/* ── 12 · Der Schluss hat eine eigene Fassung des Grusses ── */
ok('GRUSS kennt fertig',      !!GRUSS.fertig);
/* Seit 26.09.2026 feiert das Ende ohne Konfetti, seit 25.12.2026 mit zwei
   feinen Wellen aus dem Punkt — ohne Leuchten und ohne Reif. */
ok('Fertig feiert ohne Konfetti', !GRUSS.fertig.konfetti);
ok('Und mit zwei Wellen',
   document.querySelectorAll('#hallo .hallo-rahmen > .hallo-welle').length === 2);
ok('Der Abschied laesst sich Zeit zum Lesen', GRUSS.ab.dauer >= 2400, GRUSS.ab.dauer);
ok('Der Gruss beim Oeffnen haelt niemanden auf', GRUSS.an.dauer <= 2400, GRUSS.an.dauer);
ok('Kein Reif mehr um das Profilbild', !document.querySelector('#hallo .hallo-ring'));
ok('Und kein Schein dahinter', !document.querySelector('#hallo .hallo-licht'));
ok('Der Haken steht daneben',  !!document.querySelector('#hallo .hallo-haken svg'));
/* Der Gruss braucht jemanden zum Gruessen — sonst kehrt er sofort um. */
ME = normalize({ id:'pGruss', vorname:'Anna', nachname:'Muster', dob:'1994-03-14' });
zeigeGruss('fertig');
ok('Buehne traegt fertig',    el('hallo').classList.contains('fertig'));
ok('Name steht im Gruss',     el('hallo-t').textContent.indexOf('Anna') > -1, el('hallo-t').textContent);
ok('Und zwar freundlich',     el('hallo-t').textContent.indexOf('Hi ') === 0, el('hallo-t').textContent);
ok('Darunter das Willkommen', el('hallo-s').textContent === 'Willkommen bei MOJI.', el('hallo-s').textContent);
/* Das zugeteilte Profilbild ist der Grund fuer diese Buehne — es muss zu sehen sein. */
ok('Profilbild ist gesetzt',  (el('hallo-img').getAttribute('src') || '').indexOf('av-') === 0,
   el('hallo-img').getAttribute('src'));
ok('Und wird nicht versteckt', document.querySelector('#hallo .hallo-rahmen') !== null
   && el('hallo').classList.contains('fertig'));
/* Seit 26.09.2026 setzt sich der Name Zeichen fuer Zeichen zusammen. */
var hz = el('hallo-t').querySelectorAll('.hz');
ok('Der Name steht Zeichen fuer Zeichen', hz.length === 'HiAnna!'.length, hz.length);
ok('Jedes Zeichen kennt seinen Platz',
   hz.length > 0 && hz[hz.length - 1].style.getPropertyValue('--i') === String(hz.length - 1),
   hz.length ? hz[hz.length - 1].style.getPropertyValue('--i') : '-');
ok('Die Leerzeichen bleiben stehen', el('hallo-t').textContent === 'Hi Anna!', el('hallo-t').textContent);
ok('Der Name bleibt in einer Huelle beisammen',
   !!el('hallo-t').querySelector('i .hw') && el('hallo-t').querySelector('i .hw').textContent === 'Anna');
/* Seit 11.11.2026 derselbe Grund wie hinter der App: die Grundfarbe und
   eine zweite Ausgabe der fuenf Farbwolken, keine eigene Verlaufsflaeche. */
ok('Der Grund ist eine eigene Lage', !!document.querySelector('#hallo > .hallo-grund > .bg'));
ok('Mit denselben fuenf Wolken wie die App',
   document.querySelectorAll('#hallo .hallo-grund .bg .blob > span').length === 5
   && document.querySelectorAll('body > .bg .blob > span').length === 5);
ok('Und ohne eigene Verlaufsflaeche', !document.querySelector('#hallo .aurahg'));
ok('Die Kopie uebernimmt den Stand der echten Wolken', typeof halloWolken === 'function');
ok('Die Buehne selbst traegt sie nicht mehr', !el('hallo').classList.contains('aurahg'));
ok('Der Weg vom Punkt zum Bild ist gemessen', /^-?[0-9.]+px$/.test(el('hallo').style.getPropertyValue('--punkt-y')),
   el('hallo').style.getPropertyValue('--punkt-y'));
/* Der Lichtstreif stand als heller Stummel am Bildrand. */
ok('Kein Lichtstreif mehr', !document.querySelector('#hallo .hallo-komet'));
ok('Hinter dem Bild liegt sein Pastell',
   el('hallo').style.getPropertyValue('--hallo-bg').charAt(0) === '#',
   el('hallo').style.getPropertyValue('--hallo-bg'));
/* Der Lichtstaub ist am 26.09.2026 wieder rausgeflogen — die violetten
   Punkte passten nicht zur Flaeche. Dafuer ziehen grosse Lichter im Grund. */
ok('Kein Lichtstaub mehr', !el('hstaub') && typeof window.halloStaub === 'undefined');
/* Ohne Leiste darunter kein Flug — dann blendet alles gemeinsam aus. */
ok('Ohne sichtbare Leiste gibt es kein Ziel', halloZiel() === null);
grussEnde();
ok('Dann tritt der Gruss wie bisher ab', el('hallo').classList.contains('weg'));
ok('Und fliegt nicht', !el('hallo').classList.contains('fliegt'));

/* ── 13 · Das Profil kommt aus dem Funnel ── */
ME = null; _funnelId = null; OB.mailOk = true;
const p = sichereProfil();
ok('Profil angelegt',      !!p && p.vorname === 'Anna' && p.nachname === 'Muster');
ok('Geburtsdatum steht',   !!p && p.dob === '1994-03-14', p && p.dob);
ok('Arbeitsort gesetzt',   !!p && p.ort === EMPLOYER, p && p.ort);
ok('Erinnerung uebernommen', !!p && p.mailOk === true, p && p.mailOk);
ok('Gefragt wurde',        !!p && p.mailGefragt === true, p && p.mailGefragt);
/* Wer die Frage nie gesehen hat, gilt nicht als gefragt. */
ME = null; _funnelId = null; OB.mailOk = null;
const pOffen = sichereProfil();
ok('Ohne Antwort bleibt die Erinnerung aus und die Frage offen', pOffen.mailOk === false && pOffen.mailGefragt === false);
/* „Später“: die Vorgabe gilt, und die Begruessung sagt es. */
OB.planSpaeter = true; ME.post = []; postWillkommen();
ok('Spaeter: die Begruessung nennt die Vorgabe', /Arbeitszeiten fehlen noch/.test(ME.post[0].text), ME.post[0].text.slice(-60));
OB.planSpaeter = false; ME.post = []; postWillkommen();
ok('Sonst steht davon nichts da', ME.post[0].text.indexOf('fehlen noch') < 0);
/* Ein neues Profil behaelt die Fassung, in der es entstanden ist. */
document.documentElement.dataset.theme = 'dark'; ME = null; _funnelId = null;
ok('Dunkel begonnen, dunkel geblieben', sichereProfil().erscheinung === 'dark');
document.documentElement.dataset.theme = 'light'; ME = null; _funnelId = null;
ok('Und hell bleibt hell', sichereProfil().erscheinung === 'light');

/* ── 14 · Die Fassung wird beim ersten Profil uebernommen ── */
sessionStorage.setItem('moji.fassung.wahl', 'dark');
ME.erscheinung = 'light';
erscheinungAusProfil();
ok('Wahl vom Einstieg gilt', ME.erscheinung === 'dark', ME.erscheinung);
ok('Vermerk ist verbraucht', sessionStorage.getItem('moji.fassung.wahl') === null);
ok('Seite ist dunkel',       document.documentElement.dataset.theme === 'dark',
   document.documentElement.dataset.theme);
erscheinungAusProfil();
ok('Ohne Vermerk bleibt das Profil massgeblich', ME.erscheinung === 'dark');

/* ── 15 · Der Schriftzug, der sich selbst schreibt ── */
ok('Logo liegt in der Zeile',   !!document.querySelector('#ein-h #ms-logo img'));
/* In der Zeile steht nur noch, was die Schleife hineinschreibt. */
/* Nicht gegen document.body pruefen: dort steht dieses Skript selbst mit drin. */
ok('Kein fester Text mehr', el('v-login').innerHTML.indexOf('Los ' + 'geht') < 0);
ok('Die Zeile traegt einen Namen fuer Vorleseprogramme',
   document.getElementById('ein-h').getAttribute('aria-label') === 'MOJI');
ok('Zwei Woerter in der Schleife', MS_WOERTER.length === 2 && MS_WOERTER[0] === 'MOJI'
   && MS_WOERTER[1] === '文字', MS_WOERTER.join(' '));
const kinder = msBau('MOJI');
ok('Vier Buchstaben gebaut',    kinder.length === 4, kinder.length);
ok('Sie fangen geschlossen an', kinder.every(i => i.style.width === '0px'));
ok('Und tragen ihre Breite',    kinder.every(i => i.dataset.w !== undefined));
const jp = msBau('文字');
ok('Japanisch bekommt die Ersatzschrift', jp.every(i => i.className.indexOf('cjk') > -1),
   jp.map(i => i.className).join('|'));
ok('Klopfen bricht nichts',     (msKlopf(), true));
ok('Geklopft wird nur am Anfang', MS_KLOPF_RUNDEN === 2, MS_KLOPF_RUNDEN);
ok('Das Maennchen wackelt',     (msWackeln(), document.getElementById('ms-logo').classList.contains('wackelt')));
ok('Ohne Einstieg keine Schleife', (msStop(), _msAus === true));

/* ── 15b · Am Rechner die Website, am Handy die App (25.12.2026) ──
   jsdom meldet 1024 x 768 ohne Finger, also einen Rechner. Die einzelnen
   Geraete prueft Abschnitt 19 mit der Weiche allein. */
ok('Am Rechner startet die App nicht', AM_HANDY === false && darfRein() === false);
ok('Und ist schon unterwegs zur Website', document.documentElement.classList.contains('zur-website'));
ok('Dabei ist von ihr nichts zu sehen', getComputedStyle(document.body).display === 'none');
ok('Die alte Seite mit dem Code ist weg', !el('deskgate') && !el('dg-fassung') && typeof zeigeSperre === 'undefined');
ok('Oben links geht es zur Website', !!el('lg-website') && el('lg-website').getAttribute('href') === 'website/');
ok('Der Knopf sagt, wohin', el('lg-website').textContent.trim() === 'Website');
ok('Er steht am Einstieg vor dem Fassungsschalter',
   el('lg-website').parentNode === el('lg-start') && el('lg-website').nextElementSibling === el('lg-fassung'));
ok('Nur dort, nicht in der App selbst', document.querySelectorAll('.zurweb').length === 1);
ok('Keine ID doppelt', document.querySelectorAll('#ms-wort').length === 1
   && document.querySelectorAll('#ms-logo').length === 1 && document.querySelectorAll('#lg-fassung').length === 1);
ok('Der Schriftzug steht auf dem Einstieg', msBuehne().id === 'lg-start');
el('lg-start').classList.add('on');
ok('Dort ist er zu sehen', msSichtbar() === true);
el('lg-start').classList.remove('on');
ok('Ohne Einstieg nicht', msSichtbar() === false);
msStart(el('lg-start')); msStop();
ok('Und die Schleife ruht', _msAus === true && msBuehne().id === 'lg-start');

/* ── 16 · Hinunterschieben zum Schliessen ── */
ok('Griff im Adressblatt', !!document.querySelector('#lg-mailstep .sheet-grab .grip'));
ok('Griff im Codeblatt',   !!document.querySelector('#lg-codestep .sheet-grab .grip'));
ok('Zug am Adressblatt verdrahtet', typeof window.__mailReset === 'function');
ok('Zug am Codeblatt verdrahtet',   typeof window.__codeReset === 'function');

/* ── 17 · Das Maennchen steht auch ueber den Blaettern ── */
CLOUD_ON = true; loginScreen();
const marken = Array.from(document.querySelectorAll('.blatt-mark .mj'));
ok('Ueber beiden Blaettern steht MOJI', marken.length === 2, marken.length);
ok('Gezeichnet, nicht als Bild',  marken.every(m => !!m.querySelector('svg')));
ok('Beim Code haelt er den Brief', !!document.querySelector('#lg-codestep .mj[data-pose="brief"]'));

/* ── 18 · Face ID nachtraeglich einrichten ──
   Die Frage nach dem Code-Login. Sie trug bis 14.09.2026 noch das alte
   Seitengeruest und das Wort "Passkey". */
const fid = el('v-pkask');
go('v-pkask');
ok('Die Frage steht auf derselben Buehne', fid.classList.contains('fn') && !!fid.querySelector('.fn-fuss'), fid.className);
ok('Und heisst Face ID', fid.querySelector('.fn-h').textContent === 'Nächstes Mal mit Face ID?',
   fid.querySelector('.fn-h').textContent);
ok('Das Wort Passkey kommt nicht mehr vor', fid.textContent.indexOf('Passkey') === -1,
   fid.textContent.trim().slice(0, 60));
ok('Zwei Knoepfe unten',
   !!fid.querySelector('.fn-fuss #pk-ask-go.einb.prim') && !!fid.querySelector('.fn-fuss #pk-ask-skip.einb.zweit'));
ok('Kein Textlink mehr', !fid.querySelector('.linkbtn'));
ok('MOJI wird gescannt', !!fid.querySelector('.mj[data-pose="scan"] svg'));
/* Alle Einzelfragen: dieselbe Form, MOJI darueber, hoechstens zwei Knoepfe. */
['v-zugang','v-lokal','v-pkask','v-erinask','v-wait'].forEach(id => {
  go(id); const v = el(id);
  ok('Einheitlich: ' + id, v.classList.contains('fn') && !!v.querySelector('.mj svg') && v.querySelector('.fn-h').textContent.length > 5
     && v.querySelectorAll('.fn-fuss .einb').length === 2 && document.body.classList.contains('nobar'),
     v.querySelector('.fn-h').textContent);
});
/* Sie gehoert der ganzen Flaeche, wie Einstieg und Funnel — sonst
   stuende der Kasten unten halb ausserhalb des Schirms. */
go('v-pkask');
ok('Ohne Kopfleiste', document.body.classList.contains('nobar'), document.body.className);

/* ── 17b · Die Frage nach Face ID kommt nur bei sicherem Stand ──
   Ein gescheiterter Abruf sah fuer diese Abfrage bis 14.09.2026 aus wie
   ein leeres Konto. Wer dann einrichtete, obwohl laengst ein Passkey da
   war, verlor ihn — pkAdd() raeumte damals erst alles ab. Asynchron,
   weil askPasskey() bei unbekanntem Stand erst nachsieht. */
(async function(){
  PASSKEY = true; UID = 'u-test';
  try{ localStorage.removeItem('maru.pkask.' + UID); }catch(e){}

  let weiter = 0;
  PK_LISTE = null; go('v-cal');
  await askPasskey(() => { weiter++; });
  ok('Unbekannter Stand fragt nicht', weiter === 1
     && !el('v-pkask').classList.contains('on'),
     'weiter=' + weiter + ' liste=' + PK_LISTE);

  weiter = 0; PK_LISTE = [];
  await askPasskey(() => { weiter++; });
  ok('Leeres Konto wird gefragt', weiter === 0
     && el('v-pkask').classList.contains('on'), 'weiter=' + weiter);

  weiter = 0; PK_LISTE = [{ id:'p1' }]; go('v-cal');
  await askPasskey(() => { weiter++; });
  ok('Mit Passkey wird nicht gefragt', weiter === 1
     && !el('v-pkask').classList.contains('on'), 'weiter=' + weiter);

  PK_LISTE = null; PASSKEY = false; UID = null;
  window.__FERTIG = true;
})();
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

/* Der letzte Abschnitt laeuft asynchron — erst abwarten, dann auswerten.
   Ohne das stuenden die letzten Pruefungen gar nicht in der Liste. */
(async function(){
  const bis = Date.now() + 8000;
  while (!dom.window.__FERTIG && Date.now() < bis) {
    await new Promise(r => setTimeout(r, 40));
  }

/* ── 18 · Was sich in jsdom nicht messen laesst ──
   Ohne Layout ist jede Hoehe 0 und requestAnimationFrame zeichnet
   nichts. Diese Punkte werden darum am Quelltext geprueft. */
const E = dom.window.__E || [];
const roh = (name, bedingung, zusatz) =>
  E.push({ name: name, ok: !!bedingung, zusatz: zusatz === undefined ? '' : String(zusatz) });
/* 25.12.2026: gefragt statt vorgegeben — eine Einwilligung, die schon
   angekreuzt ist, waere keine. */
roh('Die Erinnerung beginnt ohne Antwort', HTML.includes('sched:defaultSched(), mailOk:null, pkOk:false'));
roh('Auch ein neuer Durchlauf beginnt ohne', HTML.includes('OB.mailOk = null; OB.pkOk = false;'));
roh('Die alte Sprechblase ist weg', HTML.indexOf('za-blase') === -1 && HTML.indexOf('zaTippen') === -1);
/* Die Augen von MOJI duerfen nie im iPhone haengen: bewegt werden nur
   transform und opacity. */
const bewegt = (HTML.match(/@keyframes (?:mj|fn|zg|zaRein|zf|zc|zw|zt)[A-Za-z]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g) || []);
roh('Neue Bewegungen gefunden', bewegt.length >= 12, bewegt.length);
roh('Sie bewegen nur, was fluessig laeuft',
    bewegt.every(k => !/[{;](?:width|height|top|left|margin|padding|filter|box-shadow)\s*:/.test(k)),
    bewegt.filter(k => /[{;](?:width|height|top|left|margin|padding|filter|box-shadow)\s*:/.test(k)).map(k => k.slice(11, 40)).join(' | '));
roh('Und jede Animation im Weg hat ihre Keyframes', (function(){
  const da = {}; (HTML.match(/@keyframes ([A-Za-z0-9_-]+)/g) || []).forEach(k => { da[k.slice(11)] = 1; });
  const fehlt = {}; (HTML.match(/animation:\s*([a-z][A-Za-z0-9]+) [\d.]+m?s/g) || []).forEach(a => { const n = a.replace(/animation:\s*/, '').split(' ')[0]; if(!da[n]) fehlt[n] = 1; });
  return Object.keys(fehlt).length === 0;
})());
/* Beides nur am iPhone zu sehen, darum am Quelltext festgehalten: Safari
   verteilt Ueberschriften falsch, solange die Woerter keine Breite haben,
   und rueckt beim Tippen den sichtbaren Ausschnitt nach unten. */
roh('Ueberschriften werden nach dem Einsetzen neu verteilt', (HTML.match(/fnAusgleich/g) || []).length >= 5);
roh('Die Buehne folgt dem sichtbaren Ausschnitt', HTML.includes("window.visualViewport.addEventListener('scroll', fnHoch)")
    && HTML.includes('translate:0 var(--fn-o,0px)'));
roh('Ruhige Geraete bekommen keine Bewegung', /@media\s*\(prefers-reduced-motion:\s*reduce\)\{[^@]*\.mj/.test(HTML));
roh('Die Raeder stehen vor der Einblendung', /function raederRichten/.test(HTML)
    && (HTML.match(/raederRichten\(/g) || []).length >= 3);
/* Ein Anlegen darf nichts wegnehmen. */
roh('Anlegen raeumt nicht mehr von selbst auf',
    /async function pkAdd\(knopf\)\{/.test(HTML) && !/pkAdd\(knopf, true\)/.test(HTML));
/* Genau ein Aufruf, und der steht in pkErneuern() — dem Weg, den man im
   Menue bewusst waehlt. */
roh('Aufgeraeumt wird nur auf dem bewussten Weg',
    (HTML.match(/await pkAlleLoeschen\(\)/g) || []).length === 1,
    (HTML.match(/await pkAlleLoeschen\(\)/g) || []).length + ' Aufrufe');
roh('Und gefragt nur bei sicherem Stand',
    /if\(!Array\.isArray\(PK_LISTE\) \|\| PK_LISTE\.length\)\{ weiter\(\); return; \}/.test(HTML));
/* Das Profilbild war am Funnelende das einzige runde der App. */
roh('Der Gruss macht das Bild nicht mehr rund',
    !/\.hallo\.fertig \.hallo-bild\{ ?border-radius:50%/.test(HTML));
/* ─── 25.12.2026: der Punkt oeffnet sich zum Bild ─── */
roh('Der Punkt oeffnet sich zum Profilbild',
    /@keyframes bildAuf\{from\{transform:scale\(\.12\)\}\}/.test(HTML)
    && /\.hallo-bild\{[\s\S]{0,400}animation:bildAuf \.62s var\(--bild-start\) var\(--feder\) both/.test(HTML));
roh('Rund faengt er an, mit den Ecken des Bilds hoert er auf',
    /@keyframes bildEcken\{from\{border-radius:50%\}\}/.test(HTML) && /\.hallo-bild\{[^}]*border-radius:30%/.test(HTML));
roh('Das Gruen der Kugel gibt das Bild frei',
    /\.hallo-bild::after\{[\s\S]{0,160}linear-gradient\(180deg,#B0F01B,#62F58A 50%,#1BF7C4\)[\s\S]{0,80}animation:punktWeg/.test(HTML));
roh('Es ist dasselbe Gruen wie im Vorspann',
    (HTML.match(/linear-gradient\(180deg,#B0F01B,#62F58A 50%,#1BF7C4\)/g) || []).length >= 2);
roh('Ohne Vorspann springt der Punkt erst auf',
    /\.hallo:not\(\.nachspann\):not\(\.ab\) \.hallo-bild\{[\s\S]{0,200}punktKommt \.24s/.test(HTML));
roh('Er steigt dabei von der Mitte an seinen Platz',
    /@keyframes halloSteigt\{from\{transform:translateY\(var\(--punkt-y,0px\)\)\}\}/.test(HTML));
roh('Es bleibt so klein, dass es scharf ist',
    /\.hallo-rahmen\{position:relative;width:clamp\(104px,31vw,124px\)/.test(HTML));
roh('Und traegt den hellen Rand, mit dem es in der Leiste landet',
    /\.hallo-bild\{[\s\S]{0,260}box-shadow:0 0 0 6px rgba\(var\(--s-hoch\),\.96\)/.test(HTML));
roh('Die Zeichen steigen dicht hintereinander aus einer Kante',
    /\.hallo-in b \.hz\{[\s\S]{0,120}animation:halloZeichen [\d.]+s calc\(var\(--hz-start\) \+ var\(--i\) \* 14ms\)/.test(HTML)
    && /@keyframes halloZeichen\{from\{transform:translateY\(118%\)\}\}/.test(HTML)
    && /\.hallo-in b \.hw\{[^}]*overflow:hidden/.test(HTML));
roh('Im Gruss wird nichts mehr weichgezeichnet', (function(){
  var a = HTML.indexOf('/* ─── Begrüßung nach dem Anmelden'), b = HTML.indexOf('/* ═══ JAHRESRÜCKBLICK');
  var teil = HTML.slice(a, b).replace(/@keyframes halloBild\{[\s\S]*?\n\}/, '');
  return a > -1 && b > a && teil.indexOf('filter:blur') === -1;
})());
roh('Nach dem Vorspann ist der Punkt schon da, das Bild geht sofort auf',
    /\.hallo\.nachspann\{--bild-start:\.02s;/.test(HTML)
    && /hallo\.classList\.add\('nachspann'\)/.test(HTML)
    && /classList\.remove\('weg','ab','neu','fertig','fliegt','kommt','nachspann'\)/.test(HTML));
/* Am 27.09.2026 wieder raus: die Lichtkegel waren zu kraeftig. Der Grund
   traegt nur die Farbwolken der Hauptseite. */
roh('Der Grund traegt nur die Farbwolken der Hauptseite',
    !/\.hallo-grund::after/.test(HTML) && !/--kegel-a:/.test(HTML) && !/kegelZiehen/.test(HTML));
roh('Das Licht im Export bleibt leise',
    /--licht-a:\.22;/.test(HTML) && (HTML.match(/--licht-a:\.13;/g) || []).length === 2);
roh('Das Licht kennt beide Fassungen',
    (HTML.match(/--licht-a:/g) || []).length === 3, (HTML.match(/--licht-a:/g) || []).length);
roh('Beim Abflug blitzt kein Haken auf, wo keiner stand',
    !/\.hallo\.fliegt \.hallo-haken\{/.test(HTML)
    && /\.hallo\.neu\.fliegt \.hallo-haken\{opacity:1/.test(HTML)
    && !/\.hallo\.fertig[^{]*\.hallo-haken\{/.test(HTML));
/* ─── Registrierung und Abschied im neuen Kleid ─── */
roh('Der Reif ist ganz weg', !/hallo-ring|ringZieh|ringAuf|--ring-start/.test(HTML));
roh('Der Lichtschein des Grusses auch', !/hallo-licht|halloPuls|lichtBlitz/.test(HTML));
roh('Und nichts schwebt mehr', !/halloSchweben|markSchweben/.test(HTML));
roh('Der Lichtstreif ist ganz weg', HTML.indexOf('hallo-komet') === -1 && HTML.indexOf('kometLauf') === -1);
roh('Die Wellen gehen vom aufgehenden Bild aus',
    /\.hallo\.fertig \.hallo-welle\{display:block;animation:halloWelle 1\.1s \.42s/.test(HTML)
    && /\.hallo\.fertig \.hallo-welle\.w2\{animation-delay:\.6s\}/.test(HTML));
/* Bei 1,46 enden sie ueber dem Namen; 1,7 schnitt durch die Schrift. */
roh('Und laufen nicht durch den Namen', (function(){
  const m = /@keyframes halloWelle\{[^@]*scale\((1\.\d+)\)\}\}/.exec(HTML);
  return !!m && +m[1] <= 1.5;
})());
roh('Die Wellen stehen nicht schon vor ihrem Einsatz da',
    /@keyframes halloWelle\{0%\{opacity:0;/.test(HTML));
roh('Der Abschied kommt aus der Leiste', /function halloAnflug\(von\)\{/.test(HTML)
    && /const von = form === 'ab' \? halloZiel\(\) : null;/.test(HTML));
roh('Dabei blendet nur der Grund auf, nicht das Bild',
    /\.hallo\.on\{display:grid\}/.test(HTML) && /\.hallo\.on \.hallo-grund\{animation:halloRein \.46s/.test(HTML)
    && /\.hallo\.kommt \.hallo-bild\{animation:none\}/.test(HTML));
/* doLogout() wartet GRUSS_REIN ab, bevor es darunter die Seite wechselt.
   Blendete der Grund laenger auf, schiene der Wechsel durch. */
roh('Der Grund deckt, bevor das Abmelden die Seite wechselt', (function(){
  const c = /\.hallo\.on \.hallo-grund\{animation:halloRein \.(\d+)s/.exec(HTML), j = /const GRUSS_REIN = (\d+);/.exec(HTML);
  return !!c && !!j && +j[1] >= +c[1] * 10 && !/\.hallo\.kommt \.hallo-grund\{/.test(HTML);
})());
roh('Zum Schluss schliesst sich das Bild wieder zum Punkt',
    /\.hallo\.ab\.weg \.hallo-bild\{animation:bildZu \.9s \.04s linear forwards,\s*bildRund/.test(HTML)
    && /@keyframes bildZu\{0%\{[^}]*\}40%\{transform:scale\(\.12\)\}78%\{transform:scale\(\.12\)[^}]*\}100%\{transform:scale\(0\)\}\}/.test(HTML));
/* Safari vergisst ein fertiges transform, solange auf demselben Element
   noch ein scale wartet: der Punkt wurde zur grossen gruenen Kugel. */
roh('Und zwar in einer einzigen Bewegung', !/punktGeht/.test(HTML));
roh('Und wird dabei gruen', /\.hallo\.ab\.weg \.hallo-bild::after\{animation:punktDa/.test(HTML));
roh('Der Punkt faellt an MOJIs Platz auf der Anmeldeseite',
    /@keyframes punktFaellt\{to\{transform:translate\(var\(--zu-x,0px\),var\(--zu-y,0px\)\)\}\}/.test(HTML)
    && /function abschiedZiel\(el\)\{/.test(HTML));
roh('Und dort waechst MOJI aus ihm heraus',
    /z\.el\.classList\.add\('waechst'\)/.test(HTML) && /\.ms-logo\.waechst\{animation:mojiWaechst/.test(HTML));
roh('MOJI steht dort erst, wenn der Punkt da ist', (function(){
  const j = /ABSCHIED_DA = (\d+)/.exec(HTML), c = /punktFaellt \.(\d+)s \.(\d+)s/.exec(HTML);
  return !!j && !!c && +j[1] >= (+c[1]) * 10 + (+c[2]) * 100;
})());
roh('Beim Abmelden greift der Cloud-Zuhoerer nicht vor',
    /evt === 'SIGNED_OUT' && ME && !_meldetAb/.test(HTML)
    && /async function doLogout\(\)\{\s*if\(_meldetAb\) return;\s*_meldetAb = true;\s*try\{ await abmeldenMitAbschied\(\); \}\s*finally\{ _meldetAb = false; abschiedFrei\(\); \}/.test(HTML));
roh('Das Menue bleibt stehen, bis der Abschied deckt',
    /const gedeckt = wait\(GRUSS_REIN\);\s*return gedeckt\.then\(\(\) => menuZu\(true\)\);/.test(HTML)
    && /if\(b\.dataset\.act === 'logout'\)\{ doLogout\(\); return; \}[\s\S]{0,20}menuZu\(\);/.test(HTML));
roh('Der Abschied wartet auf die Anmeldeseite',
    /if\(el\.classList\.contains\('ab'\) && _meldetAb\)\{ _abWartet = true; return; \}/.test(HTML));
roh('Gruen wird das Bild erst, wenn es klein ist', (function(){
  const g = /punktDa \.(\d+)s \.(\d+)s/.exec(HTML), b = /bildZu \.(\d+)s \.(\d+)s/.exec(HTML);
  const ms = z => Math.round(+('0.' + z) * 1000);
  return !!g && !!b && ms(g[2]) >= ms(b[2]) + ms(b[1]) * .4 * .4 && ms(g[1]) + ms(g[2]) <= ms(b[1]) * .4 + ms(b[2]);
})());
roh('Die Zahl am Profilbild fliegt nicht allein weiter', /body\.halloflug #av-zaehler\{visibility:hidden\}/.test(HTML));
roh('Das Abraeumen wartet, bis der Abschied fertig ist',
    /const GRUSS_WEG = 1000;/.test(HTML) && /\.hallo\.ab\.weg\{animation:halloBleibt 1s/.test(HTML));
roh('Das Bild fliegt in die Leiste', /function halloFlug\(ziel\)\{/.test(HTML));
roh('Die Bahn laeuft ueber eine eigene Zeitkurve', /const zeit = kurve\(\.5, 0, \.14, 1\);/.test(HTML));
roh('Solange es fliegt, ist sein Platz leer',
    /body\.halloflug \.tabbar \.avatar, body\.halloflug #av-zaehler\{opacity:0;transition:none\}/.test(HTML));
roh('Der Grund blendet beim Abflug ab',
    /\.hallo\.fliegt \.hallo-grund\{ animation:halloGrundWeg \.8s \.2s/.test(HTML));
/* Eine Klasse, die #v-cal eine Animation gibt, ersetzt viewIn — und wenn
   sie geht, laeuft viewIn von vorn: der Kalender sprang nach der Landung
   14 px hinunter und glitt wieder hoch. */
roh('Beim Flug bewegt sich der Kalender nicht',
    !/body\.halloflug #v-cal\{/.test(HTML) && !/body\.halloflug #app\{/.test(HTML));
roh('Und keine Klasse ersetzt mehr viewIn auf dem Kalender',
    !/body\.[a-z]+ #v-cal\{ ?animation:/.test(HTML));
roh('Das Hereinfahren am Funnelende laeuft ueber Web Animations',
    /function kalenderRein\(\)\{[\s\S]{0,200}v\.animate\(/.test(HTML));
roh('Und wartet nicht auf den Flug', /if\(!\$\('#hallo'\)\.classList\.contains\('fliegt'\)\) kalenderRein\(\);/.test(HTML));
roh('Weniger Bewegung: kein Flug', /function halloZiel\(\)\{[\s\S]{0,400}prefers-reduced-motion: reduce/.test(HTML));
roh('MOJI zieht sich vor der Uebergabe in den Punkt zusammen',
    /playIntro\._c = setTimeout\(introSammeln, rest - SAMMELN\);/.test(HTML));
roh('Auf der Anmeldeseite kommt die Schale mit den Knoepfen dazu herauf',
    /\.ein\.frisch \.einbox\{animation:einKommt/.test(HTML) && /if\(flug\) einFrisch\(\);/.test(HTML));
roh('Der Schriftzug faengt nach der Landung gleich an',
    /n === 1 \? MS_TAKT\.ankunft : MS_TAKT\.vorlauf/.test(HTML));
/* ── 19 · Die Weiche und die Website (25.12.2026) ──
   Die Weiche steht ganz oben im Kopf und laeuft hier allein, einmal je
   Geraet. */
const weicheAb = HTML.indexOf('<script>'), weiche = HTML.slice(weicheAb + 8, HTML.indexOf('</script>', weicheAb));
roh('Die Weiche ist das erste Skript, vor jedem Stil', /window\.MOJI_GERAET = /.test(weiche) && weicheAb < HTML.indexOf('<style>'));
const amGeraet = g => {
  const d = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>',
    { url: 'https://moji-app.at/' + (g.such || ''), runScripts: 'outside-only', virtualConsole: vc });
  const w = d.window, setz = (o, k, v) => Object.defineProperty(o, k, { get: () => v, configurable: true });
  setz(w, 'innerWidth', g.b); setz(w, 'innerHeight', g.h);
  setz(w.navigator, 'userAgent', g.ua || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
  setz(w.navigator, 'platform', g.platz || 'Win32'); setz(w.navigator, 'maxTouchPoints', g.finger || 0);
  w.matchMedia = q => ({ matches: g.maus === false ? /coarse/.test(q) : /fine|hover:hover/.test(q) });
  w.eval(weiche);
  const weg = w.document.documentElement.classList.contains('zur-website');
  d.window.close();
  return weg ? 'Website' : 'App';
};
[['iPhone', { b:390, h:797, ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X)', finger:5, maus:false }, 'App'],
 ['iPhone quer', { b:844, h:390, ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X)', finger:5, maus:false }, 'App'],
 ['Android', { b:412, h:915, ua:'Mozilla/5.0 (Linux; Android 16; Pixel 10)', finger:5, maus:false }, 'App'],
 ['iPad, das sich als Mac ausgibt', { b:1032, h:1376, platz:'MacIntel', finger:5, maus:false }, 'App'],
 ['Surface ohne Maus', { b:912, h:1368, finger:10, maus:false }, 'App'],
 ['Mac', { b:1440, h:820, platz:'MacIntel' }, 'Website'],
 ['Windows', { b:1920, h:950 }, 'Website'],
 ['Laptop mit Touchscreen und Maus', { b:1536, h:730, finger:10 }, 'Website'],
 ['Rechner, schmales Fenster', { b:420, h:900 }, 'Website'],
 ['Kleiner Laptop, niedriges Fenster', { b:1366, h:600 }, 'Website'],
 ['Handy, das sich als Rechner ausgibt', { b:412, h:780, ua:'Mozilla/5.0 (X11; Linux x86_64)', platz:'Linux', finger:5, maus:false }, 'App'],
 ['Rechner mit ?desktop=1', { b:1440, h:820, such:'?desktop=1' }, 'App']
].forEach(([name, g, soll]) => { const ist = amGeraet(g); roh(name + ': ' + soll, ist === soll, ist); });
roh('Aus der Adresse geht nichts mit zur Website', /location\.replace\('website\/'\);/.test(weiche) && !/location\.hash|location\.href/.test(weiche));
roh('Der Knopf haelt beim Andruecken', /\.zurweb:active\{ scale:\.94 \}/.test(HTML) && /\.zurweb\{[^}]*height:46px/.test(HTML));
roh('Eine aeltere Schleife tritt ab, wenn die Buehne wechselt',
    /const meine = \+\+_msLauf;/.test(HTML) && /meine !== _msLauf/.test(HTML));

const wurzelOrdner = path.join(__dirname, '..');
const lies = d => fs.readFileSync(path.join(wurzelOrdner, d), 'utf8');
const seiten = { website: lies('website/index.html'), impressum: lies('impressum/index.html'), datenschutz: lies('datenschutz/index.html') };
Object.entries(seiten).forEach(([name, s]) => {
  const fehlt = [...s.matchAll(/(?:src|href|srcset)="([^"#]+)"/g)].map(m => m[1])
    .concat([...s.matchAll(/'([a-z-]+\.mp4)'/g)].map(m => m[1]))
    .filter(u => !/^(https?:|mailto:|data:)/.test(u))
    .filter(u => { const z = path.join(wurzelOrdner, name, u); return !fs.existsSync(z) || (u.endsWith('/') && !fs.existsSync(path.join(z, 'index.html'))); });
  roh('Seite ' + name + ': alle Verweise und Dateien gibt es', fehlt.length === 0, fehlt.join(' '));
  roh('Seite ' + name + ': laedt nichts von fremden Rechnern', !/<(?:script|img|iframe|video|source|link rel="(?:stylesheet|preload|icon)")[^>]*(?:src|href)="https?:/.test(s));
  roh('Seite ' + name + ': dieselbe Sicherheitsregel, nur eigene Dateien', /Content-Security-Policy" content="default-src 'self';/.test(s) && !/Content-Security-Policy"[^>]*https:/.test(s));
  roh('Seite ' + name + ': Impressum und Datenschutz sind verlinkt', /href="[^"]*impressum\/"/.test(s) && /href="[^"]*datenschutz\/"/.test(s));
});
roh('Im Impressum stehen Firma, Sitz und Firmenbuch',
    /Studio Maru OG/.test(seiten.impressum) && /6020 Innsbruck/.test(seiten.impressum) && /FN 675244 g/.test(seiten.impressum));
roh('Der Datenschutz nennt jeden, der Daten bekommt',
    ['Supabase', 'Resend', 'GitHub'].every(n => seiten.datenschutz.includes(n)));
/* Die Sicherheitsregel der App sagt, wohin sie spricht. Kommt dort eine Adresse
   dazu, muss sie auch in die Datenschutzerklaerung. */
const regel = (HTML.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
roh('Und die App spricht mit niemandem, der dort fehlt',
    (regel.match(/https:\/\/[^\s;"]+/g) || ['?']).every(u => /\.supabase\.co$/.test(u)), (regel.match(/https:\/\/[^\s;"]+/g) || []).join(' '));
roh('Und wo man sich beschweren kann', /dsb\.gv\.at|Datenschutzbeh/.test(seiten.datenschutz));
/* Das Logo auf der Website ist das aus der App, Byte fuer Byte. Gerendert ist
   MOJI nur im Film (Marco, 25.12.2026). */
const webCss = lies('website/stil.css');
const appMoji = (HTML.match(/LOGO_MOJI\s*=\s*["'`]data:image\/webp;base64,([A-Za-z0-9+/=]+)/) || [])[1] || '';
roh('Das Logo der Website ist das Original aus der App',
    appMoji.length > 3000 && Buffer.from(appMoji, 'base64').equals(fs.readFileSync(path.join(wurzelOrdner, 'website', 'moji.webp'))));
roh('Und steht auf allen drei Seiten oben, neben dem Schriftzug',
    Object.values(seiten).every(s => /<header class="kopf">\s*<a [^>]*><img src="[^"]*moji\.webp"[^>]*><img class="wortmarke"/.test(s)));
roh('Die Kopfleiste geht beim Scrollen mit', /\.kopf\{position:fixed;/.test(webCss));
roh('Ohne animation-timeline bleibt ihr Glas immer an',
    /@supports\(animation-timeline:scroll\(\)\)\{\s*\.kopf::before\{animation:glas/.test(webCss) && !/\.kopf::before\{[^}]*opacity/.test(webCss));
roh('Ruhige Geraete: der Film startet nicht von selbst', /will = !ruhig\.matches/.test(seiten.website));
['film-quer.mp4', 'film-hoch.mp4'].forEach(f => {
  const mb = fs.existsSync(path.join(wurzelOrdner, 'website', f)) ? fs.statSync(path.join(wurzelOrdner, 'website', f)).size / 1048576 : 0;
  roh(f + ' ist da und unter 12 MB', mb > .2 && mb < 12, mb.toFixed(1) + ' MB');
});
/* Die Karten unter dem Film (26.12.2026). Ihre Clips setzt das Skript aus dem
   Namen zusammen, die Dateipruefung oben sieht sie darum nicht. */
const karten = [...seiten.website.matchAll(/<article class="karte k-([a-z]+)" data-k="([a-z]+)">([\s\S]*?)<\/article>/g)];
roh('Sechs Karten unter dem Film, die Sicherheit zuerst', karten.length === 6 && karten[0][1] === 'sicher', karten.map(k => k[1]).join(' '));
roh('Jede Karte hat Clip und Standbild, quer und hoch, je Clip unter 3 MB', karten.every(k => ['quer', 'hoch'].every(f => {
  const z = e => path.join(wurzelOrdner, 'website', 'karten', k[2] + '-' + f + e);
  return fs.existsSync(z('.webp')) && fs.existsSync(z('.mp4')) && fs.statSync(z('.mp4')).size < 3 * 1048576;
})));
roh('Hinter jedem Plus stehen drei Einzelheiten, zu Beginn zugeklappt', karten.every(k =>
  (k[3].match(/<li>/g) || []).length === 3 && k[3].includes('<ul id="m-' + k[2] + '" hidden>') && k[3].includes('aria-expanded="false" aria-controls="m-' + k[2] + '"')));
roh('Und je ein Balken darunter', (seiten.website.match(/aria-label="Karte \d, /g) || []).length === 6);
roh('Ruhige Geraete: auch die Karten starten nicht von selbst', (seiten.website.match(/will = !ruhig\.matches/g) || []).length === 2);
roh('Die Karten versprechen nicht mehr, als stimmt', !/rechtssicher|in der EU\b|Frankfurt/i.test(karten.map(k => k[3]).join(' ')));

/* ── Einladungscode in der Datenbank (seit 25.12.2026) ──
   Das Schloss sitzt in der Migration, nicht in der App. */
const ein = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'migrations', '20261225160000_einladungscode.sql'), 'utf8');
roh('Der Code selbst steht nirgends im Repo — es ist oeffentlich',
    /gen_random_bytes\(8\)/.test(ein) && !/insert into public\.firmen[^;]*'[A-HJ-NP-Z2-9]{8}'/.test(ein));
roh('Codes und Zugang sind von aussen nicht lesbar',
    ein.includes('revoke all on public.firmen, public.zugang, public.zugang_versuche from anon, authenticated;'));
roh('Ohne Zugang kein Datensatz', /create policy "eigene Zeile anlegen"[\s\S]*?meine_firma\(\) is not null\);/.test(ein));
roh('Ohne Zugang keine Zeile in der Namensliste',
    (ein.match(/with check \(user_id = auth\.uid\(\) and firma = public\.meine_firma\(\)\);/g) || []).length === 2);
roh('Der Ausloeser macht niemanden mehr zum Mitglied', /if f is null then\s*\n\s*return new;/.test(ein));
roh('Zehn falsche Codes, dann eine Stunde Pause', /interval '1 hour'\) >= 10 then\s*\n\s*return 'zu_oft';/.test(ein));
roh('Wer schon dabei ist, bleibt dabei', ein.includes('jemand Bestehendes haette keinen Zugang mehr'));

let schlecht = 0;
console.log('');
E.forEach(e => {
  if (!e.ok) schlecht++;
  console.log((e.ok ? '  ok   ' : '  FEHL ') + e.name + (e.ok || !e.zusatz ? '' : '  → ' + e.zusatz));
});
console.log('');
console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
/* Ohne diesen Vermerk ist der Lauf unterwegs abgebrochen — dann sagen die
   bestandenen Prüfungen nichts aus. Genau das ist hier einmal passiert und
   sah in der Übersicht wie ein Haken aus. */
if (!dom.window.__FERTIG) console.log('  FEHL  Der Testlauf ist vorzeitig abgebrochen.');
process.exit(schlecht || !dom.window.__FERTIG ? 1 : 0);
})();
