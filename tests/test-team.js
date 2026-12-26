/* Testlauf: Meine Firma laedt im Hintergrund (seit 25.12.2026).
   Vorher wurde das Team bei jedem Oeffnen verworfen und in drei Schritten
   nacheinander neu geholt. Geprueft wird gegen eine nachgebaute Datenbank,
   deren Antworten der Test selbst freigibt: was wann gefragt wird, was die
   Seite dabei zeigt und dass eine alte Antwort nichts Neues ueberschreibt. */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const ZIEL = process.argv[2] || path.join(__dirname, '..', 'index.html');
const vc = new VirtualConsole();
['jsdomError','error','warn'].forEach(e => vc.on(e, () => {}));

const dom = new JSDOM(fs.readFileSync(ZIEL, 'utf8'), {
  url: 'https://moji-app.at/', runScripts: 'dangerously',
  pretendToBeVisual: true, virtualConsole: vc
});

const pruef = `
window.__E = [];
function ok(n, b, z){ window.__E.push({ n:n, ok:!!b, z: z===undefined?'':String(z) }); }
function kopie(x){ return JSON.parse(JSON.stringify(x)); }
/* Eigener Geltungsbereich, damit kein Hilfsname einen der App trifft. */
(async () => {
const ruhe = () => new Promise(r => setTimeout(r, 0));

/* ── Nachgebaute Datenbank ── */
const DB = { m:[], t:[], fragen:[], offen:[], halten:false, fehler:null, tee:null };
function antwort(d){
  if(!DB.halten) return Promise.resolve(d);
  return new Promise(r => DB.offen.push(() => r(d)));
}
function frei(){ const o = DB.offen; DB.offen = []; o.forEach(f => f()); }
sb = {
  rpc(n, x){
    DB.fragen.push(n);
    if(n === 'tee_senden') return antwort(DB.tee ? DB.tee(x) : { data:[{ punkte:1 }] });
    return Promise.resolve({ data:null });
  },
  from(tab){
    return {
      select(){ DB.fragen.push(tab); return antwort(DB.fehler ? { error:DB.fehler } : { data:kopie(tab === 'tee' ? DB.t : DB.m) }); },
      upsert(z){ DB.fragen.push('upsert'); if(DB.schreibt) DB.m = DB.m.filter(m => m.user_id !== z.user_id).concat([kopie(z)]); return Promise.resolve({ error:null }); }
    };
  }
};
const jetzt = () => new Date().toISOString();
const wer = (id, n) => ({ user_id:id, vorname:n, kuerzel:'T', avatar:3, filiale:'Linz', stufe:2, zuletzt:jetzt() });
const reihe = () => [].map.call(document.querySelectorAll('#fi-team .tm'), z => z.dataset.mit).join(',');
const zeile = id => [].find.call(document.querySelectorAll('#fi-team .tm'), z => z.dataset.mit === id);

try{
  save = () => {}; bueroHolen = async () => null;
  ME = normalize({ id:'pT', vorname:'Tina', nachname:'Test', dob:'1990-01-01', sched: defaultSched() });
  CLOUD_ON = true; UID = 'u-ich';
  DB.m = [wer('u-ich','Tina'), wer('u-a','Ada'), wer('u-b','Bo'), wer('u-c','Cleo')];
  DB.t = [{ a:'u-a', b:'u-ich', punkte:9, letzt_a:null, letzt_b:null }, { a:'u-b', b:'u-ich', punkte:4, letzt_a:'2026-01-05', letzt_b:null }];

  /* ── Vorladen ── */
  DB.halten = true;
  const p1 = teamVorladen();
  ok('Team und Tees werden zugleich gefragt, nicht nacheinander', DB.fragen.join(',') === 'mitglieder,tee', DB.fragen.join(','));
  const p2 = teamVorladen();
  ok('Eine zweite Anfrage haengt sich an die erste', DB.fragen.length === 2, DB.fragen.length);
  frei(); await p1; await p2;
  ok('Danach liegt das Team bereit', !!TEAM && TEAM.length === 4 && TEAM_VON === 'u-ich');
  _zaehlerFrei = true; malZaehler();
  const becherU = () => [].map.call(document.querySelectorAll('#tab-tees img:not(.weg)'), b => b.dataset.von).join();
  ok('Und in der Leiste steht ein Becher', becherU() === 'u-b', becherU());
  ok('Neben den Gesichtern der anderen', document.querySelectorAll('#tab-leute img').length === 3);
  ok('Nichts davon liegt am Geraet', Object.keys(localStorage).every(k => String(localStorage.getItem(k)).indexOf('Cleo') === -1));

  /* ── Oeffnen: sofort da ── */
  DB.fragen = [];
  firmaAuf();
  ok('Die Seite steht sofort mit allen Leuten', document.querySelectorAll('#fi-team .tm').length === 4);
  ok('Ohne graue Platzhalter', !document.querySelector('#fi-team .tw-z'));
  ok('Wer wartet, steht oben', reihe().split(',')[0] === 'u-b', reihe());
  await ruhe();
  ok('Was eben geholt wurde, wird nicht noch einmal geholt', DB.fragen.indexOf('mitglieder') === -1, DB.fragen.join(','));
  ok('Die eigene Zeile wird trotzdem gemeldet', DB.fragen.indexOf('upsert') > -1);

  /* ── Auffrischen ohne Flackern ── */
  go('v-cal'); TEAM_STAND = Date.now() - 60e3; DB.fragen = [];
  DB.m[1].filiale = 'Wels'; DB.t[0].punkte = 10;
  firmaAuf();
  const ada = zeile('u-a'), sendeKnopf = zeile('u-b').querySelector('.tm-send');
  ok('Alter Stand: gezeigt wird er trotzdem gleich', !!ada && DB.fragen.indexOf('mitglieder') > -1);
  frei(); await ruhe(); await ruhe(); await ruhe();
  ok('Das Neue zieht in dieselbe Zeile ein', zeile('u-a') === ada && ada.querySelector('.wo').textContent.indexOf('Wels') === 0, ada.querySelector('.wo').textContent);

  ok('Unveraendertes wird nicht angefasst, ein Tipp geht nicht verloren', zeile('u-b').querySelector('.tm-send') === sendeKnopf);

  /* Wer schon hingegriffen hat, dem springt keine Zeile weg. */
  go('v-cal'); TEAM_STAND = 0; firmaAuf();
  const vorher = reihe();
  document.querySelector('#fi-team').dispatchEvent(new window.MouseEvent('pointerdown', { bubbles:true }));
  DB.offen = []; TEAM_LAUF = null; TEAM_STAND = 0;
  DB.t.push({ a:'u-c', b:'u-ich', punkte:2, letzt_a:'2026-02-01', letzt_b:null });
  teamAuffrischen(); frei(); await ruhe(); await ruhe(); await ruhe();
  ok('Nach einer Beruehrung bleibt die Reihenfolge stehen', reihe() === vorher, reihe());
  ok('Aber die Auskunft ist neu', zeile('u-c').classList.contains('offen'));
  go('v-cal'); firmaAuf();
  ok('Beim naechsten Oeffnen ist neu sortiert', reihe().split(',').slice(0, 2).sort().join() === 'u-b,u-c', reihe());
  await ruhe();

  /* ── Senden ── */
  DB.fragen = [];
  DB.tee = () => ({ data:[{ punkte:5 }] });
  const knopf = zeile('u-b').querySelector('.tm-send');
  knopf.click();
  ok('Der Knopf laeuft und ist gesperrt', knopf.disabled && knopf.classList.contains('laeuft'));
  knopf.click();
  ok('Ein zweiter Tipp schickt nichts', DB.fragen.filter(f => f === 'tee_senden').length === 1);
  /* Eine Abfrage, die vor dem Senden losging, kommt erst danach an. */
  const nr = TEE_NR;
  TEAM_LAUF = null; const senden = DB.offen; DB.offen = [];
  const alt = teamLaden(); const alteAntwort = DB.offen; DB.offen = [];
  senden.forEach(f => f()); await ruhe(); await ruhe();
  ok('Danach steht Heute da', zeile('u-b').querySelector('.tm-send').disabled && zeile('u-b').textContent.indexOf('Heute') > -1);
  ok('Der Ring ist gewachsen', zeile('u-b').querySelectorAll('.tm-ring path')[1].getAttribute('style').indexOf('stroke-dasharray:40 ') === 0,
     zeile('u-b').querySelectorAll('.tm-ring path')[1].getAttribute('style'));
  ok('Sein Becher ist aus der Leiste weg, der andere steht noch', becherU() === 'u-c', becherU());
  alteAntwort.forEach(f => f()); await alt;
  ok('Die verspaetete Antwort setzt nichts zurueck', TEE_NR === nr + 1 && TEE_PAARE['u-b'].punkte === 5 && TEE_PAARE['u-b'].heuteSchon === true && !TEE_OFFEN['u-b'],
     JSON.stringify(TEE_PAARE['u-b']));

  /* Geht es schief, ist der Knopf wieder frei. */
  DB.halten = false; DB.tee = () => ({ error:{ message:'aus' } });
  const k2 = zeile('u-a').querySelector('.tm-send'); k2.click(); await ruhe(); await ruhe();
  ok('Bei einem Fehler ist der Knopf wieder frei', !k2.disabled && !k2.classList.contains('laeuft'));

  /* ── Kein Netz ── */
  go('v-cal'); TEAM_STAND = 0; DB.fehler = { message:'Failed to fetch' };
  firmaAuf(); await ruhe(); await ruhe(); await ruhe();
  ok('Ohne Netz bleibt die Liste stehen', document.querySelectorAll('#fi-team .tm').length === 4);
  ok('Und eine Zeile sagt es', !document.querySelector('.fi-stand').hidden && document.querySelector('.fi-stand').textContent === 'Gerade kein Netz.', document.querySelector('.fi-stand').textContent);

  /* ── Noch nichts da: Platzhalter ── */
  teamVergessen(); DB.fehler = null; DB.halten = true;
  ok('Vergessen heisst leer', TEAM === null && !Object.keys(TEE_PAARE).length && document.getElementById('fi-team').innerHTML === '');
  firmaAuf();
  ok('Ohne Liste stehen graue Formen da', document.querySelectorAll('#fi-team .tw-z').length === 7);
  ok('Und Vorleser hoeren, dass geladen wird', document.querySelector('#fi-team [role=status]').getAttribute('aria-label') === 'Dein Team wird geladen');
  frei(); await ruhe(); await ruhe(); await ruhe();
  ok('Dann kommen die Leute', document.querySelectorAll('#fi-team .tm').length === 4 && !document.querySelector('#fi-team .tw-z'));
  ok('Und treten nacheinander auf', document.getElementById('v-firma').classList.contains('frisch'));

  /* Schlaegt es dann fehl, laesst es sich wiederholen. */
  teamVergessen(); DB.halten = false; DB.fehler = { message:'Failed to fetch' };
  firmaAuf(); await ruhe(); await ruhe(); await ruhe();
  const nochmal = document.querySelector('#fi-team [data-nochmal]');
  ok('Ohne Liste und ohne Netz gibt es einen Knopf', !!nochmal);
  DB.fehler = null; nochmal.click(); await ruhe(); await ruhe(); await ruhe();
  ok('Der holt das Team', document.querySelectorAll('#fi-team .tm').length === 4);

  /* ── Ganz neu im Team: die eigene Zeile fehlt noch ── */
  teamVergessen(); DB.m = DB.m.filter(m => m.user_id !== 'u-ich'); DB.schreibt = true;
  firmaAuf(); for(let i = 0; i < 6; i++) await ruhe();
  ok('Wer neu ist, steht nach dem Anlegen auch da', !!zeile('u-ich') && !TEAM_FEHLER, reihe() + ' ' + TEAM_FEHLER);

  /* ── Abmelden, jemand anderer kommt ── */
  DB.halten = true; TEAM_STAND = 0; const spaet = teamHolen();
  UID = null; teamVergessen(); frei(); await spaet;
  ok('Eine Antwort nach dem Abmelden bleibt draussen', TEAM === null && !Object.keys(TEE_PAARE).length);
  TEAM = [wer('u-ich','Tina')]; TEAM_VON = 'u-ich'; UID = 'u-neu';
  firmaAuf();
  ok('Ein fremder Stand wird nie gezeigt', !zeile('u-ich'));
} catch(e){ ok('Lauf ohne Ausnahme', false, e && e.stack); }
ME = null; CLOUD_ON = false; UID = null;
window.__FERTIG = true;
})();
`;

const s = dom.window.document.createElement('script');
s.textContent = pruef;
dom.window.document.body.appendChild(s);

const t0 = Date.now();
const warten = setInterval(() => {
  if (!dom.window.__FERTIG && Date.now() - t0 < 15000) return;
  clearInterval(warten);
  const E = dom.window.__E || [];
  let schlecht = 0;
  console.log('');
  E.forEach(e => {
    if (!e.ok) schlecht++;
    console.log((e.ok ? '  ok   ' : '  FEHL ') + e.n + (e.ok || !e.z ? '' : '  → ' + e.z));
  });
  console.log('');
  console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
  process.exit(schlecht || !dom.window.__FERTIG ? 1 : 0);
}, 50);
