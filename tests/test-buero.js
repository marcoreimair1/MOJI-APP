/* Testlauf: Post ans Buero.

   Seit 25.12.2026 schickt MOJI die Arbeitszeitaufzeichnung nach dem Export
   auf Wunsch an die Assistenz im Buero.

     buero-post.ts                              die Edge Function
     supabase/migrations/20261225230000_…       an wen, wie oft
     index.html                                 Text, Aufruf, Vermerk

   Die Funktion laeuft hier wirklich, mit nachgestellter Anmeldung,
   Datenbank und Resend — ohne Netz. */
const fs = require('fs');
const path = require('path');

const WURZEL = path.join(__dirname, '..');
const lies = n => fs.readFileSync(path.join(WURZEL, n), 'utf8');
const app = fs.readFileSync(process.argv[2] || path.join(WURZEL, 'index.html'), 'utf8');
const ts = lies('buero-post.ts');
const mig = lies('supabase/migrations/20261225230000_buero_post.sql');
const anm = lies('mail/anmeldung.html');

const E = [];
const ok = (n, b, z) => E.push({ n, ok: !!b, z: z === undefined ? '' : String(z) });
const js = require('node:module').stripTypeScriptTypes(ts.replace(/^import \{ createClient \}.*$/m, ''));
const funktion = (quelle, name) => { const i = quelle.indexOf('function ' + name + '('); return quelle.slice(i, quelle.indexOf('\n}\n', i) + 2); };
const eng = s => s.replace(/\s+/g, ' ').replace(/ ([,)])/g, '$1').replace(/\((\w+)\) =>/g, '$1 =>').trim();

/* ── 1 · Was die App zeigt, ist was hinausgeht ── */
ok('Die Monate schreibt der Server wie die App', eng(funktion(js, 'bueroMonate')) === eng(funktion(app, 'bueroMonate')));
ok('Den Brief auch', eng(funktion(js, 'bueroText')) === eng(funktion(app, 'bueroText')));
const MONTHS = ['Jänner','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const { bueroMonate, bueroText } = new Function('MONTHS', funktion(app, 'bueroMonate') + funktion(app, 'bueroText') + ';return { bueroMonate, bueroText }')(MONTHS);
const M = (y, m) => ({ y, m });
ok('Ein Monat', bueroMonate([M(2026, 11)]) === 'Dezember 2026');
ok('Zwei im selben Jahr', bueroMonate([M(2026, 10), M(2026, 11)]) === 'November und Dezember 2026');
ok('Zwei ueber den Jahreswechsel', bueroMonate([M(2026, 11), M(2027, 0)]) === 'Dezember 2026 und Jänner 2027');
ok('Drei', bueroMonate([M(2026, 0), M(2026, 1), M(2026, 4)]) === 'Jänner, Februar und Mai 2026', bueroMonate([M(2026, 0), M(2026, 1), M(2026, 4)]));
ok('Ein ganzes Jahr', bueroMonate(MONTHS.map((x, m) => M(2026, m))) === 'Jänner bis Dezember 2026');
ok('Mit Luecke wird aufgezaehlt', !bueroMonate([0, 1, 2, 4].map(m => M(2026, m))).includes('bis'));
const brief = bueroText('Ada', [M(2026, 11)], 'Mia Sommer');
ok('Der Brief gruesst, sagt was drin ist und dankt', brief[0] === 'Hallo Ada,' && /^anbei meine Arbeitszeitaufzeichnung für Dezember 2026/.test(brief[1]) && /Danke/.test(brief[3]) && brief[3].endsWith('\nMia Sommer'));
ok('Bei mehreren Monaten Mehrzahl', /anbei meine Arbeitszeitaufzeichnungen für/.test(bueroText('Ada', [M(2026, 10), M(2026, 11)], 'x')[1]));

/* ── 2 · Dieselbe Mailhuelle ── */
const stil = s => (s.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
ok('Dieselbe Huelle wie die anderen Mails', stil(ts).length > 300 && stil(ts) === stil(anm));
ok('Genau die der Monatserinnerung', funktion(ts, 'huelle') === funktion(lies('monatsmail.ts'), 'huelle'));

/* ── 3 · Nichts Privates im oeffentlichen Projekt ── */
const adressen = s => (s.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g) || []).filter(a => a !== 'no-reply@moji-app.at' && !/\.(test|invalid)$/.test(a) && !/supabase-js@/.test(a) && !/^\w+@d\.test/.test(a));
ok('Keine Adresse in Funktion und Migration', adressen(ts).length === 0 && adressen(mig).length === 0, adressen(ts + mig).join(', '));
ok('Name und Adresse kommen aus der Datenbank', /to: \[an\.mail\]/.test(ts) && /bueroText\(an\.name/.test(ts));
ok('Die App fragt nur nach dem Vornamen', /sb\.rpc\('buero_name'\)/.test(app) && !/buero_mail'/.test(app));
ok('Von aussen kommt niemand an die Tabellen', mig.includes('revoke all on public.buero_post from anon, authenticated;') && mig.includes('alter table public.buero_post enable row level security;'));
ok('Anmelden und Vermerken darf nur der Dienst',
   mig.includes('revoke all on function public.buero_post_anmelden(uuid, uuid) from public, anon, authenticated;')
   && mig.includes('revoke all on function public.buero_post_gesendet(uuid) from public, anon, authenticated;'));
ok('Das Versandbuch geht mit dem Konto', /user_id\s+uuid not null references auth\.users\(id\) on delete cascade/.test(mig));
ok('Und merkt sich keine Monate', !/monate\s+text/.test(mig));
ok('Das Gateway prueft die Anmeldung', /\[functions\.buero-post\]\s*verify_jwt = true/.test(lies('supabase/config.toml')));

/* ── 4 · Die Funktion selbst ── */
(async () => {
  const JWT = 'a.b.c', ID = '0f0e0d0c-0b0a-4908-8706-050403020100';
  const W = { mails: [], rpc: [], antworten: [], stand: { stand: 'ok', name: 'Ada', mail: 'buero@test.invalid' }, profil: { vorname: 'Mia', nachname: 'Sommer' }, log: [] };
  let ruf;
  const cc = () => ({
    auth: { getUser: async t => t === JWT ? { data: { user: { id: 'U', email: 'mia@test.invalid' } } } : { data: { user: null }, error: { message: 'nein' } } },
    rpc: async (n, a) => { W.rpc.push([n, a]); return n === 'buero_post_anmelden' ? { data: W.stand, error: null } : { error: null }; },
    from: () => { const k = { select: () => k, eq: () => k, maybeSingle: async () => ({ data: { data: W.profil }, error: null }) }; return k; }
  });
  const deno = { env: { get: k => ({ SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test', SUPABASE_URL: 'http://x', RESEND_API_KEY: 'y' })[k] }, serve: h => { ruf = h; } };
  try{
    new Function('createClient', 'Deno', 'fetch', 'setTimeout', 'console', js)(cc, deno,
      async (u, o) => { const s = W.antworten.shift() || 200; W.mails.push({ url: u, kopf: o.headers, inhalt: JSON.parse(o.body), s }); return new Response('{}', { status: s }); },
      f => f(), { error: (...a) => W.log.push(a.join(' ')) });
  }catch(e){ ok('Die Funktion laesst sich nachbauen', false, e.message); return ende(); }
  const PDF = '%PDF-1.3 Inhalt ä';
  const frag = (was = {}, kopf = {}) => {
    const f = new FormData();
    const w = Object.assign({ pdf: new Blob([PDF], { type: 'application/pdf' }), monate: '2026-12', sendung: ID }, was);
    Object.keys(w).forEach(k => { if(w[k] !== null) f.append(k, w[k]); });
    return ruf(new Request('http://x', { method: 'POST', headers: Object.assign({ authorization: 'Bearer ' + JWT, origin: 'https://moji-app.at' }, kopf), body: f }));
  };
  const vor = await ruf(new Request('http://x', { method: 'OPTIONS', headers: { origin: 'https://moji-app.at' } }));
  ok('Der Browser darf von moji-app.at aus fragen', vor.status === 204 && vor.headers.get('access-control-allow-origin') === 'https://moji-app.at'
     && /authorization/.test(vor.headers.get('access-control-allow-headers')));
  ok('Von einer fremden Seite aus nicht', (await ruf(new Request('http://x', { method: 'OPTIONS', headers: { origin: 'https://fremd.test' } }))).headers.get('access-control-allow-origin') === 'https://moji-app.at');

  ok('Ohne Anmeldung: nein', (await frag({}, { authorization: '' })).status === 401);
  ok('Mit einem blossen API-Schluessel: nein', (await frag({}, { authorization: 'Bearer sb_publishable_x' })).status === 401);
  ok('Mit einem fremden Token: nein', (await frag({}, { authorization: 'Bearer x.y.z' })).status === 401);
  ok('Was kein PDF ist: nein', (await frag({ pdf: new Blob(['<html>']) })).status === 400);
  ok('Ohne Datei: nein', (await frag({ pdf: null })).status === 400);
  ok('Zu gross: nein', (await frag({ pdf: new Blob([PDF, new Uint8Array(4 * 1024 * 1024)]) })).status === 413);
  for(const m of ['', '2026-13', '2026-00', 'Dezember', '2026-12;x', '1999-01', '2026-12,'])
    ok('Monate „' + m + '": nein', (await frag({ monate: m })).status === 400);
  ok('Krumme Kennung: nein', (await frag({ sendung: 'x' })).status === 400);
  ok('Bis dahin ging nichts hinaus und nichts ins Buch', W.mails.length === 0 && W.rpc.length === 0);

  const probe = await (await frag({ probe: '1' })).json();
  ok('Der Probelauf verschickt und vermerkt nichts', probe.probe === true && probe.monate === 'Dezember 2026' && W.mails.length === 0 && W.rpc.length === 0, JSON.stringify(probe));
  ok('Und verraet keine Adresse', !JSON.stringify(probe).includes('@'));

  const gut = await frag({ monate: '2026-12,2026-11' });
  const m = W.mails[0], i = m && m.inhalt;
  ok('Eine Mail geht hinaus', gut.status === 200 && (await gut.clone().json()).ok === true && W.mails.length === 1);
  ok('Ans Buero, sonst an niemanden', i.to.length === 1 && i.to[0] === 'buero@test.invalid' && !i.cc && !i.bcc);
  ok('Antworten kommen zur Person', i.reply_to.length === 1 && i.reply_to[0] === 'mia@test.invalid');
  ok('Der Absender nennt sie', i.from === '"Mia Sommer über MOJI" <no-reply@moji-app.at>', i.from);
  ok('Betreff mit Monaten und Namen', i.subject === 'Arbeitszeit November und Dezember 2026 · Mia Sommer', i.subject);
  ok('Der Text ist der aus der App', i.text === bueroText('Ada', [M(2026, 10), M(2026, 11)], 'Mia Sommer').join('\n\n') + '\n');
  ok('Auch in der gestalteten Fassung', i.html.includes('Hallo Ada,') && i.html.includes('liebe Grüße<br>Mia Sommer'));
  ok('Das PDF haengt unveraendert daran', i.attachments.length === 1 && Buffer.from(i.attachments[0].content, 'base64').toString() === PDF);
  ok('Mit dem Dateinamen aus der App', i.attachments[0].filename === 'Arbeitsaufzeichnung_Sommer_Mia_2026-11_bis_2026-12.pdf', i.attachments[0].filename);
  ok('Mit Kennung gegen doppelte Post', m.kopf['Idempotency-Key'] === 'buero-' + ID);
  ok('Erst fragen, dann senden, dann vermerken', W.rpc.map(r => r[0]).join() === 'buero_post_anmelden,buero_post_gesendet' && W.rpc[0][1].wer === 'U');
  ok('Die Antwort verraet keine Adresse', !(await gut.text()).includes('@'));

  W.mails = []; W.rpc = []; W.antworten = [500, 429, 200];
  ok('Bei Stau versucht sie es noch zweimal', (await frag()).status === 200 && W.mails.length === 3);
  W.mails = []; W.rpc = []; W.antworten = [422];
  const abgelehnt = await frag();
  ok('Lehnt Resend ab, sagt sie das und vermerkt nichts', abgelehnt.status === 502 && W.mails.length === 1 && !W.rpc.some(r => r[0] === 'buero_post_gesendet'));
  ok('Im Protokoll nur der Status', W.log.length && !W.log.join().includes('@'), W.log.join());
  W.mails = []; W.stand = { stand: 'schon', name: 'Ada' };
  ok('Zweimal dieselbe Sendung: ja sagen, nicht senden', (await (await frag()).json()).ok === true && W.mails.length === 0);
  W.stand = { stand: 'zu_oft' };
  const oft = await frag();
  ok('Zu oft: gebremst, mit eigenem Wort', oft.status === 429 && (await oft.json()).fehler === 'zu_oft' && W.mails.length === 0);
  W.stand = { stand: 'kein_buero' };
  ok('Ohne Buero: nein', (await frag()).status === 403 && W.mails.length === 0);

  /* Der Name kommt aus dem Profil, das die Person selbst schreibt. */
  W.stand = { stand: 'ok', name: 'Ada', mail: 'buero@test.invalid' }; W.mails = [];
  W.profil = { vorname: 'Mia"\r\nBcc: x@y.test', nachname: '<b>Sommer</b>' + 'x'.repeat(200) };
  await frag();
  const k = W.mails[0].inhalt;
  ok('Kein Umbruch und keine zweite Adresse im Absender', !/[\r\n]/.test(k.from + k.subject) && (k.from.match(/@/g) || []).length === 1 && (k.from.match(/"/g) || []).length === 2, k.from);
  ok('Kein fremdes HTML in der Mail', !k.html.includes('<b>Sommer'));
  W.profil = { vorname: 7 };
  ok('Ohne brauchbaren Namen: nein', (await frag()).status === 400 && W.mails.length === 1);
  ende();
})().catch(e => { ok('Der Lauf ging durch', false, e.stack); ende(); });

function ende(){
  let f = 0;
  E.forEach(e => { if(!e.ok) f++; console.log((e.ok ? '  ok   ' : '  FEHL ') + e.n + (e.ok || !e.z ? '' : '  → ' + e.z)); });
  console.log('\n' + E.length + ' Prüfungen, ' + (E.length - f) + ' bestanden, ' + f + ' gescheitert');
  process.exit(f ? 1 : 0);
}
