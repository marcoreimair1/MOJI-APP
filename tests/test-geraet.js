/* Testlauf: Was am Geraet bleibt (seit 25.12.2026).
   Beim Abmelden blieb der Zwischenspeicher liegen, ohne Netz blieb man
   sogar angemeldet, und ein lokales Profil wanderte ungefragt in das
   Konto der naechsten Person. Geprueft wird mit der ECHTEN Anmelde-
   Bibliothek aus bibliothek/ und einem gekappten Netz. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { JSDOM, VirtualConsole } = require('jsdom');

const ORT = path.join(__dirname, '..');
const ZIEL = process.argv[2] || path.join(ORT, 'index.html');
const HTML = fs.readFileSync(ZIEL, 'utf8');
const vc = new VirtualConsole();
['jsdomError','error','warn'].forEach(e => vc.on(e, () => {}));
const E = [];
const ok = (n, b, z) => E.push({ n, ok: !!b, z: z === undefined ? '' : String(z) });

/* ── 1 · Nichts mehr von fremden Servern ── */
const SUMMEN = {
  'jspdf-2.5.1.js': '98ccf17aa10c20bb1301762618fcc9b6ab3a4e7f26b6071d64d0b41154df3875',
  'pdf-3.11.174.js': '5b5799e6f8c680663207ac5b42ee14eed2a406fa7af48f50c154f0c0b1566946',
  'pdf-worker-3.11.174.js': 'feabdf309770ed24bba31a5467836cdc8cf639c705af27d52b585b041bb8527b',
  'supabase-2.121.0.js': '4ec3b7e87b1e41c3b11e62ff3a5a066bb8f35cc18a9f06ea97e03ed58952b782'
};
Object.keys(SUMMEN).forEach(d => {
  let s = '';
  try{ s = crypto.createHash('sha256').update(fs.readFileSync(path.join(ORT, 'bibliothek', d))).digest('hex'); }catch(e){}
  ok(d + ' ist unveraendert die gepruefte Fassung', s === SUMMEN[d], s);
  ok(d + ' wird von der Seite benutzt', HTML.includes("'bibliothek/" + d + "'") || HTML.includes('"bibliothek/' + d + '"'));
});
ok('Kein Code mehr von jsdelivr oder cdnjs', !/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com/.test(HTML));
const csp = (HTML.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/) || [])[1] || '';
const regel = n => ((csp.split(';').map(x => x.trim()).find(x => x.indexOf(n + ' ') === 0) || '').slice(n.length + 1));
ok('Die Seite hat eine Sicherheitsregel, vor dem ersten Skript', csp && HTML.indexOf('Content-Security-Policy') < HTML.indexOf('<script'));
ok('Code nur von der eigenen Adresse', regel('script-src') === "'self' 'unsafe-inline'", regel('script-src'));
ok('Daten gehen nur an die eigene Datenbank',
   (regel('connect-src').match(/https:[^ ]*/g) || []).join() === (HTML.match(/url: '(https:[^']*)'/) || [])[1], regel('connect-src'));
ok('Alles andere: nur eigene Dateien', regel('default-src') === "'self'" && regel('base-uri') === "'none'" && regel('form-action') === "'none'");
ok('Namen haben eine Obergrenze', ['lg-vn','in-vn','in-nn','dt-vn','dt-nn'].every(i => HTML.includes('<input id="' + i + '" maxlength="60"')));

/* ── 2 · Das Geraet ── */
const dom = new JSDOM(HTML, { url: 'https://moji-app.at/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
w.__ok = ok;
w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
w.__NETZ = { an: false, rufe: [] };
const falsch = (u, o) => {
  w.__NETZ.rufe.push(String(u).split('?')[0].split('/').slice(-2).join('/'));
  return w.__NETZ.an ? Promise.resolve(new Response(null, { status: 204 })) : Promise.reject(new TypeError('Failed to fetch'));
};
w.fetch = falsch;
w.eval(fs.readFileSync(path.join(ORT, 'bibliothek', 'supabase-2.121.0.js'), 'utf8') + ';window.supabase = supabase;');

const pruef = `
(async () => {
const ok = window.__ok;
try{
  const kopie = x => JSON.parse(JSON.stringify(x));
  const online = b => Object.defineProperty(navigator, 'onLine', { value: b, configurable: true });
  const SCHL = 'sb-kzduwbmiytusvlbotrrr-auth-token';
  const an = () => { const v = document.querySelector('.view.on'); return v ? v.id : ''; };
  const teil = o => btoa(JSON.stringify(o)).split('=').join('').split('+').join('-').split('/').join('_');
  const jetzt = Math.floor(Date.now() / 1000);
  const sitzung = uid => ({ access_token: teil({ alg:'ES256', typ:'JWT' }) + '.' + teil({ sub:uid, exp: jetzt + 3000 }) + '.' + teil({ x:1 }),
    refresh_token:'r', token_type:'bearer', expires_in:3000, expires_at: jetzt + 3000, user:{ id:uid, email:uid + '@test.invalid' } });
  const person = (vn, stand) => { const p = normalize({ id:'p' + vn, vorname:vn, nachname:'Test', dob:'1990-01-01', sched:defaultSched() });
    p.events = { '2026-10-05':{ t:'krank', s:'full' } }; p.mailGefragt = true; p.updated = stand; return p; };
  const reste = () => Object.keys(localStorage).filter(k => (localStorage.getItem(k) || '').indexOf('krank') >= 0);
  const neuerKlient = () => supabase.createClient(CLOUD.url, CLOUD.key, { auth:{ persistSession:true, autoRefreshToken:false, detectSessionInUrl:false } });

  teamGesehen = () => {}; teamVorladen = () => {}; pkRefresh = () => Promise.resolve();
  askPasskey = f => f(); askErinnerung = f => f(); appBetreten = () => {};
  CLOUD_ON = true;

  /* Gegenprobe: signOut() allein laesst die Sitzung ohne Netz liegen. */
  localStorage.setItem(SCHL, JSON.stringify(sitzung('u-a')));
  sb = neuerKlient();
  const r = await sb.auth.signOut();
  ok('Gegenprobe: ohne Netz scheitert signOut und die Sitzung bleibt', !!r.error && !!localStorage.getItem(SCHL), r.error && r.error.message);
  ok('Die App kennt den Namen, unter dem die Sitzung liegt', sitzungsName() === SCHL, sitzungsName());
  { const merk = sb; sb = null; ok('... auch ohne Bibliothek', sitzungsName() === SCHL, sitzungsName()); sb = merk; }

  const rein = async (uid, p, basis) => {
    localStorage.clear();
    localStorage.setItem(SCHL, JSON.stringify(sitzung(uid)));
    sb = neuerKlient(); UID = uid; MAIL = uid + '@test.invalid'; ME = p; DB.profiles = [];
    localStorage.setItem(cacheKey(), JSON.stringify(p)); basisSetzen(basis);
  };

  /* a) Funkloch: das Handy glaubt an Netz, der Aufruf scheitert */
  online(true); await rein('u-a', person('Anna', 1000), person('Anna', 1000)); _dirty = false;
  ok('Vor dem Abmelden liegt der Krankenstand am Geraet', reste().length === 2, reste().join());
  await abmeldenMitAbschied();
  ok('Abmelden im Funkloch: die Sitzung ist weg', localStorage.getItem(SCHL) === null);
  ok('... beim naechsten Oeffnen ist niemand angemeldet', (await neuerKlient().auth.getSession()).data.session === null);
  ok('... und kein Name, kein Krankenstand mehr am Geraet', reste().length === 0 && JSON.stringify(localStorage).indexOf('Anna') < 0, reste().join());
  ok('... die Anmeldeseite steht', ME === null && UID === null && an() === 'v-login', an());

  /* b) Flugmodus: der Server wird gar nicht erst gefragt */
  online(false); await rein('u-a', person('Anna', 1000), person('Anna', 1000)); _dirty = false;
  await abmeldenMitAbschied();
  ok('Abmelden im Flugmodus: ebenso', localStorage.getItem(SCHL) === null && reste().length === 0);

  /* c) Mit Netz */
  online(true); __NETZ.an = true; __NETZ.rufe.length = 0;
  await rein('u-a', person('Anna', 1000), person('Anna', 1000)); _dirty = false;
  await abmeldenMitAbschied();
  ok('Mit Netz erfaehrt es auch der Server', __NETZ.rufe.some(x => x.indexOf('logout') >= 0), __NETZ.rufe.join());
  ok('... und das Geraet ist leer', localStorage.getItem(SCHL) === null && reste().length === 0);
  __NETZ.an = false;

  /* d) Ungesichertes wird nicht weggeworfen */
  await rein('u-a', person('Anna', 2000), person('Anna', 1000)); _dirty = true;
  await abmeldenMitAbschied();
  ok('Ungesichertes bleibt fuer die Person liegen', reste().length === 2 && localStorage.getItem(SCHL) === null, reste().join());
  await wait(GRUSS_WEG + 200);
  ok('... und das wird gesagt', document.getElementById('toast-t').textContent.indexOf('noch nicht gesichert') > 0, document.getElementById('toast-t').textContent);
  ok('Ein vorgemerktes Sichern laeuft nach dem Abmelden nicht weiter', _dirty === false && _basis === null);

  /* e) Reste frueherer Anmeldungen */
  localStorage.clear();
  const leg = (uid, hier, dort) => { if(hier) localStorage.setItem('simply.cloud.' + uid, JSON.stringify(person('X', hier)));
    if(dort) localStorage.setItem('simply.basis.' + uid, JSON.stringify(person('X', dort))); };
  leg('sicher', 5, 5); leg('offen', 6, 5); leg('nurbasis', 0, 5); leg('ich', 5, 5); localStorage.setItem('simply.cloud.kaputt', '{');
  localStorage.setItem('moji.erscheinung', 'dark');
  resteLeeren('ich');
  ok('Gesicherte Reste anderer verschwinden', !localStorage.getItem('simply.cloud.sicher') && !localStorage.getItem('simply.basis.sicher') && !localStorage.getItem('simply.basis.nurbasis'));
  ok('Ungesichertes anderer bleibt', !!localStorage.getItem('simply.cloud.offen') && !!localStorage.getItem('simply.basis.offen'));
  ok('Das Eigene bleibt, die Hell-Dunkel-Wahl auch', !!localStorage.getItem('simply.cloud.ich') && localStorage.getItem('moji.erscheinung') === 'dark');

  /* e2) Profil loeschen: erst wenn die Datenbank zugestimmt hat, geht es weiter */
  const loeschWolke = fehler => { const w = neuerKlient(); let ruf = 0; w.rpc = async n => { ruf += n === 'konto_loeschen' ? 1 : 0; return { data:null, error: fehler ? { message:'weg' } : null }; }; w.rufe = () => ruf; return w; };
  online(false);
  await rein('u-a', person('Anna', 2000), person('Anna', 1000)); _dirty = true; sb = loeschWolke(true);
  menuAuf(); dlAuf(); await loeschenJetzt();
  ok('Scheitert das Loeschen, bleibt alles stehen', !!ME && UID === 'u-a' && dlOffen() && reste().length === 2 && sb.rufe() === 1);
  ok('... die Seite sagt es', document.getElementById('dl-satz').textContent.indexOf('nicht geklappt') > 0, document.getElementById('dl-satz').textContent);
  ok('... und Ungesichertes bleibt vorgemerkt', _dirty === true && !_meldetAb);
  sb = loeschWolke(false); clearTimeout(_saveT);
  const loescht = loeschenJetzt(); await wait(60);
  ok('Klappt es, verabschiedet sich MOJI', document.getElementById('hallo').classList.contains('ab') && document.getElementById('hallo-t').textContent === 'Mach’s gut, Anna!', document.getElementById('hallo-t').textContent);
  ok('... und das Menue steht noch, bis der Abschied deckt', document.getElementById('menu').classList.contains('on'));
  halloAbtreten();
  ok('... er gibt den Blick nicht zu frueh frei', !document.getElementById('hallo').classList.contains('weg') && _abWartet);
  await loescht;
  ok('Danach ist am Geraet nichts mehr', reste().length === 0 && localStorage.getItem(SCHL) === null && JSON.stringify(localStorage).indexOf('Anna') < 0, reste().join());
  ok('... niemand mehr angemeldet, die Anmeldeseite steht', ME === null && UID === null && an() === 'v-login' && !document.getElementById('menu').classList.contains('on') && !dlOffen(), an());
  ok('... und der Abschied tritt jetzt ab', document.getElementById('hallo').classList.contains('weg') && !_abWartet && !_meldetAb);
  clearTimeout(_halloT); document.getElementById('hallo').className = 'hallo';

  /* f) Ein lokales Profil und eine neue Person */
  const HOCH = []; let klappt = true;
  const wolke = () => ({ auth:{ storageKey:SCHL, signOut:async () => ({ error:null }), updateUser:async () => ({}) }, rpc:async () => ({ data:'firma', error:null }),
    from:t => { const k = { select:() => k, eq:() => k, is:() => k, gte:() => k, lte:() => k, order:() => k, maybeSingle:async () => ({ data:null, error:null }),
      upsert:async z => { if(!klappt) return { error:{ message:'weg' } }; HOCH.push([t, kopie(z)]); return { error:null }; }, update:() => k, insert:async () => ({ error:null }), then:f => f({ data:[], error:null }) }; return k; } });
  const start = (...namen) => { localStorage.clear(); sb = wolke(); CLOUD_ON = true; ME = null; UID = null; _basis = null; _dirty = false; HOCH.length = 0; klappt = true;
    DB = { profiles: namen.map(n => person(n, 100)), activeId:null }; localStorage.setItem(STORE, JSON.stringify(DB)); };
  const melde = uid => afterLogin({ user:{ id:uid, email:uid + '@test.invalid' } }, true);
  const druck = id => document.getElementById(id).click();
  const ruhe = async () => { clearTimeout(_saveT); await wait(20); await cloudFlush(); await wait(20); };

  start('Anna'); await melde('u-b');
  ok('Liegt hier ein Profil, wird gefragt', an() === 'v-lokal' && document.getElementById('lk-name').textContent === 'Anna Test', an());
  ok('... und bis dahin nichts uebernommen', ME === null && HOCH.length === 0);
  ok('... ohne Leiste und Kopfzeile', document.getElementById('tabbar').style.display === 'none' && document.body.classList.contains('nobar'));
  druck('lk-nein'); await wait(20);
  ok('Nein: der Funnel beginnt leer', an() === 'v-onboard' && ME === null && HOCH.length === 0, an());
  ok('... und das Profil der anderen Person bleibt, wo es war', JSON.parse(localStorage.getItem(STORE)).profiles.length === 1);

  start('Anna'); await melde('u-a'); druck('lk-ja'); druck('lk-ja');
  ok('Ja: das Profil gehoert jetzt zum Konto', !!ME && ME.vorname === 'Anna' && !!ME.events['2026-10-05']);
  ok('... am Geraet liegt es, bis es gesichert ist', JSON.parse(localStorage.getItem(STORE)).profiles.length === 1);
  await ruhe();
  ok('... dann ist es oben', HOCH.some(h => h[0] === 'records' && h[1].user_id === 'u-a' && h[1].data.vorname === 'Anna'));
  ok('... und das lokale ist weg', DB.profiles.length === 0 && JSON.parse(localStorage.getItem(STORE)).profiles.length === 0);

  start('Anna', 'Ben'); await melde('u-b'); druck('lk-nein');
  ok('Mehrere Profile: eines nach dem anderen', an() === 'v-lokal' && document.getElementById('lk-name').textContent === 'Ben Test');
  druck('lk-ja'); await ruhe();
  ok('... nur das eigene geht hoch und verschwindet', DB.profiles.length === 1 && DB.profiles[0].vorname === 'Anna' && HOCH.every(h => JSON.stringify(h[1]).indexOf('Anna') < 0));

  start('Anna'); klappt = false; await melde('u-a'); druck('lk-ja'); await ruhe();
  ok('Scheitert das Hochladen, bleibt es am Geraet', DB.profiles.length === 1);
  await abmeldenMitAbschied(); klappt = true;
  CLOUD_ON = true; sb = wolke(); await melde('u-c'); druck('lk-nein'); ME = person('Cem', 300); _dirty = true; await ruhe();
  ok('... auch wenn sich danach jemand anderes anmeldet und sichert', DB.profiles.length === 1 && HOCH.some(h => h[1].user_id === 'u-c'));

  start(); await melde('u-n');
  ok('Ohne lokales Profil geht es direkt in den Funnel', an() === 'v-onboard', an());
} catch(e){ ok('Lauf ohne Ausnahme', false, e && e.stack); }
clearTimeout(_saveT); ME = null; CLOUD_ON = false; UID = null;
window.__FERTIG = true;
})();
`;
w.eval(pruef);
const t0 = Date.now();
const warten = setInterval(() => {
  if (!w.__FERTIG && Date.now() - t0 < 60000) return;
  clearInterval(warten);
  if (!w.__FERTIG) ok('Lauf wurde fertig', false);
  let schlecht = 0;
  console.log('');
  E.forEach(e => { if (!e.ok) schlecht++; console.log((e.ok ? '  ok   ' : '  FEHL ') + e.n + (e.ok || !e.z ? '' : '  → ' + e.z)); });
  console.log('');
  console.log(E.length + ' Prüfungen, ' + (E.length - schlecht) + ' bestanden, ' + schlecht + ' gescheitert');
  process.exit(schlecht ? 1 : 0);
}, 100);
