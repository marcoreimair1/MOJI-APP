/* ══════════════════════════════════════════════════════════════
   MOJI · Post ans Buero
   Nach dem Export schickt MOJI die unterschriebene Arbeitszeit-
   aufzeichnung an die Assistenz im Buero (seit 25.12.2026).

   Wer ruft auf?  Die App, mit der Anmeldung der Person. Das Gateway
   prueft das Token (verify_jwt = true), und hier fragt die Funktion noch
   einmal bei der Anmeldung nach, wer es ist: ein blosser API-Schluessel
   genuegt nicht.

   Was kommt vom Geraet?  Nur das PDF, die Monate und eine Kennung.
   Empfaenger, Name und Text bestimmt der Server — sonst liesse sich ueber
   unsere Adresse Beliebiges an Beliebige verschicken. Name und Adresse des
   Bueros stehen in der Tabelle firmen, nicht in diesem oeffentlichen
   Projekt.

   Das PDF wird nicht gespeichert, es geht nur durch. Resend bewahrt
   verschickte Mails samt Anhang 30 Tage auf.

   Noetige Secrets: RESEND_API_KEY, MAIL_VON (wie monatsmail.ts).
   Veroeffentlichen: ./buero-post-deploy.sh
   ══════════════════════════════════════════════════════════════ */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const MONTHS = ['Jänner','Februar','März','April','Mai','Juni',
                'Juli','August','September','Oktober','November','Dezember'];
type Monat = { y: number, m: number };

const HERKUNFT = ['https://moji-app.at', 'https://www.moji-app.at'];
const PDF_MAX = 4 * 1024 * 1024;
const MONATE_MAX = 24;
const VERSUCHE = 3;

function esc(s: string){
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' } as Record<string,string>)[c]);
}

/* ─── Der Brief ──────────────────────────────────────────────────────
   Beide Funktionen stehen genauso in index.html: die App zeigt den Text
   vor dem Abschicken. tests/test-buero.js vergleicht sie. */
function bueroMonate(l: Monat[]){
  const eins = (o: Monat) => MONTHS[o.m] + ' ' + o.y;
  const nr = (o: Monat) => o.y * 12 + o.m;
  if(l.length > 3 && l.every((o, i) => !i || nr(o) === nr(l[i - 1]) + 1)){
    const a = l[0], z = l[l.length - 1];
    return (a.y === z.y ? MONTHS[a.m] : eins(a)) + ' bis ' + eins(z);
  }
  const teile = l.map((o, i) => l[i + 1] && l[i + 1].y === o.y ? MONTHS[o.m] : eins(o));
  return teile.length < 2 ? teile.join('') : teile.slice(0, -1).join(', ') + ' und ' + teile[teile.length - 1];
}
function bueroText(name: string, l: Monat[], wer: string){
  return ['Hallo ' + name + ',',
    'anbei ' + (l.length === 1 ? 'meine Arbeitszeitaufzeichnung' : 'meine Arbeitszeitaufzeichnungen') + ' für ' + bueroMonate(l) + ', fertig unterschrieben.',
    'Falls dir etwas auffällt, antworte einfach auf diese Mail.',
    'Danke dir und liebe Grüße\n' + wer];
}

/* Dieselbe Huelle wie die anderen MOJI-Mails. */
function huelle(titel: string, vorschau: string, karte: string, nach: string){
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${titel}</title>
<!-- MOJI · Mail-Huelle. Dieselbe in mail/anmeldung.html, mail/registrierung.html
     und monatsmail.ts — tests/test-mail.js prueft, dass sie gleich bleibt. -->
<style>
  :root{color-scheme:light dark;supported-color-schemes:light dark}
  body{margin:0;padding:0;-webkit-text-size-adjust:100%}
  a{text-decoration:none}
  @media (prefers-color-scheme:dark){
    .m-grund{background:#0C090F !important}
    .m-karte{background:#16111D !important;border-color:#271F30 !important}
    .m-titel,.m-code{color:#F3EEFF !important}
    .m-text{color:#B3A9C1 !important}
    .m-leise{color:#766D83 !important}
    .m-feld{background:#211A2B !important;border-color:#2E2539 !important}
    .m-linie{border-color:#271F30 !important}
    .m-link{color:#DC8AFF !important}
    .m-knopf2{background:#2A1E37 !important}
    .m-knopf2 a{color:#E4A4FF !important}
    .m-wort-tinte{display:none !important}
    .m-wort-hell{display:inline-block !important}
  }
</style>
</head>
<body class="m-grund" style="margin:0;padding:0;background:#F6F3FA;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;opacity:0;">${vorschau}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="m-grund" style="background:#F6F3FA;">
<tr><td align="center" style="padding:44px 16px 52px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:440px;">
  <tr><td style="padding:0 6px 22px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="padding-right:11px;vertical-align:middle;"><img src="https://moji-app.at/icon-180.png" width="34" height="34" alt="" style="display:block;border:0;border-radius:10px;"></td>
      <td style="vertical-align:middle;"><img class="m-wort-tinte" src="https://moji-app.at/moji-mail-wort-tinte.png" width="61" height="16" alt="MOJI" style="display:inline-block;border:0;"><img class="m-wort-hell" src="https://moji-app.at/moji-mail-wort-hell.png" width="61" height="16" alt="MOJI" style="display:none;mso-hide:all;border:0;"></td>
    </tr></table>
  </td></tr>
  <tr><td class="m-karte" style="background:#FFFFFF;border:1px solid #ECE6F3;border-radius:24px;padding:38px 32px 34px;">
${karte}  </td></tr>
${nach}  <tr><td class="m-leise" style="padding:22px 8px 0;font:400 12px/1.65 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#A39AAF;text-align:center;">
    MOJI · Mehr Zeit fürs Wesentliche<br>Eine App von Studio MARU 丸
  </td></tr>
</table>
</td></tr></table>
</body>
</html>
`;
}

function htmlBrief(absaetze: string[], betreff: string, wer: string){
  const schrift = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const p = absaetze.map((a, i) => `    <p class="m-text" style="margin:0${i < absaetze.length - 1 ? ' 0 16px' : ''};font:400 16px/1.6 ${schrift};color:#5E5569;">${esc(a).replace(/\n/g, '<br>')}</p>\n`).join('');
  return huelle(esc(betreff), esc(absaetze[1]), p
    + `    <p class="m-leise m-linie" style="margin:28px 0 0;padding-top:20px;border-top:1px solid #F0EBF5;font:400 12.5px/1.6 ${schrift};color:#A39AAF;">Das PDF hängt an dieser Mail. ${esc(wer)} hat es mit MOJI verschickt.</p>\n`, '');
}

/* ─── Eingaben ───────────────────────────────────────────────────────── */
/* "2026-11,2026-12" → Monate, sortiert. null, wenn etwas nicht stimmt. */
function monateLesen(s: unknown): Monat[] | null {
  if(typeof s !== 'string' || !/^\d{4}-\d{2}(,\d{4}-\d{2})*$/.test(s)) return null;
  const teile = [...new Set(s.split(','))].sort();
  const l = teile.map(t => ({ y: +t.slice(0, 4), m: +t.slice(5) - 1 }));
  if(l.length > MONATE_MAX || l.some(o => o.y < 2020 || o.y > 2100 || o.m < 0 || o.m > 11)) return null;
  return l;
}
/* Ein Name aus dem Profil. Den schreibt die Person selbst: Zeichen, die in
   einer Absenderzeile etwas bedeuten, bleiben draussen. */
function sauber(v: unknown){
  return typeof v === 'string'
    ? v.replace(/[^\p{L}\p{M}\p{N} .'’-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).trim() : '';
}
function safe(s: string){
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x';
}
function dateiName(l: Monat[], vorname: string, nachname: string){
  const k = (o: Monat) => o.y + '-' + String(o.m + 1).padStart(2, '0');
  return 'Arbeitsaufzeichnung_' + safe(nachname) + '_' + safe(vorname) + '_' + k(l[0])
    + (l.length > 1 ? '_bis_' + k(l[l.length - 1]) : '') + '.pdf';
}
/* In Stuecken, sonst sprengt ein grosses PDF den Aufrufstapel. */
function base64(b: Uint8Array){
  let s = '';
  for(let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

const warte = (ms: number) => new Promise(r => setTimeout(r, ms));
/* Die Kennung geht als Idempotency-Key mit: kommt dieselbe Sendung noch
   einmal an, verschickt Resend sie kein zweites Mal. */
async function verschicke(key: string, sendung: string, inhalt: unknown){
  let antwort: Response | null = null;
  for(let v = 0; v < VERSUCHE; v++){
    if(v) await warte(900 * v);
    try{
      antwort = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': 'buero-' + sendung },
        body: JSON.stringify(inhalt)
      });
    }catch(e){ antwort = null; continue; }
    if(antwort.ok || (antwort.status !== 429 && antwort.status < 500)) break;
  }
  return antwort;
}

Deno.serve(async (req) => {
  const von = req.headers.get('origin') || '';
  const kopf: Record<string, string> = {
    'Content-Type': 'application/json',
    'Vary': 'Origin',
    'Access-Control-Allow-Origin': HERKUNFT.includes(von) ? von : HERKUNFT[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST'
  };
  const sag = (status: number, was: unknown) => new Response(JSON.stringify(was), { status, headers: kopf });
  const nein = (status: number, fehler: string) => sag(status, { fehler });
  if(req.method === 'OPTIONS') return new Response(null, { status: 204, headers: kopf });
  if(req.method !== 'POST') return nein(405, 'methode');

  try{
    const dienst = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const key = Deno.env.get('RESEND_API_KEY') || '';
    if(!dienst || !key){ console.error('[buero-post] Secret fehlt'); return nein(500, 'fehler'); }

    /* ── Wer? ── */
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if(token.split('.').length !== 3) return nein(401, 'anmeldung');
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, dienst, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: wer, error: werFehler } = await sb.auth.getUser(token);
    const ich = wer && wer.user;
    if(werFehler || !ich || !ich.email) return nein(401, 'anmeldung');

    /* ── Was? ── */
    if(+(req.headers.get('content-length') || 0) > PDF_MAX + 20000) return nein(413, 'gross');
    const f = await req.formData().catch(() => null);
    if(!f) return nein(400, 'eingabe');
    const probe = f.get('probe') === '1';
    const monate = monateLesen(f.get('monate'));
    const sendung = String(f.get('sendung') || '');
    const pdf = f.get('pdf');
    if(!monate || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(sendung) || !(pdf instanceof Blob)) return nein(400, 'eingabe');
    if(pdf.size > PDF_MAX) return nein(413, 'gross');
    const inhalt = new Uint8Array(await pdf.arrayBuffer());
    if(new TextDecoder('latin1').decode(inhalt.subarray(0, 5)) !== '%PDF-') return nein(400, 'eingabe');

    const { data: zeile, error: zeileFehler } = await sb.from('records').select('data').eq('user_id', ich.id).maybeSingle();
    if(zeileFehler) throw new Error('records: ' + zeileFehler.message);
    const p: any = zeile && zeile.data && typeof zeile.data === 'object' ? zeile.data : {};
    const vorname = sauber(p.vorname), nachname = sauber(p.nachname);
    if(!vorname) return nein(400, 'profil');
    const name = (vorname + ' ' + nachname).trim();

    /* ── Probelauf ── geht bis hierher, schreibt und verschickt nichts. */
    if(probe) return sag(200, { ok: true, probe: true, name, datei: dateiName(monate, vorname, nachname), monate: bueroMonate(monate) });

    /* ── Darf es hinaus? ── */
    const { data: an, error: anFehler } = await sb.rpc('buero_post_anmelden', { wer: ich.id, sendung });
    if(anFehler) throw new Error('anmelden: ' + anFehler.message);
    if(an.stand === 'schon') return sag(200, { ok: true });
    if(an.stand === 'zu_oft') return nein(429, 'zu_oft');
    if(an.stand !== 'ok') return nein(403, 'kein_buero');

    const text = bueroText(an.name, monate, name);
    const betreff = 'Arbeitszeit ' + bueroMonate(monate) + ' · ' + name;
    const absender = (Deno.env.get('MAIL_VON') || 'MOJI <no-reply@moji-app.at>').replace(/^.*<|>.*$/g, '');
    const antwort = await verschicke(key, sendung, {
      from: '"' + name + ' über MOJI" <' + absender + '>',
      to: [an.mail],
      reply_to: [ich.email],
      subject: betreff,
      text: text.join('\n\n') + '\n',
      html: htmlBrief(text, betreff, name),
      attachments: [{ filename: dateiName(monate, vorname, nachname), content: base64(inhalt) }]
    });
    if(!antwort || !antwort.ok){
      /* Nur der Status: im Text koennten Adressen stehen. */
      console.error('[buero-post] Versand', antwort ? antwort.status : 'kein Netz');
      return nein(502, 'versand');
    }
    /* Steht der Vermerk nicht, faengt Resend ein zweites Mal ueber die
       Kennung ab. */
    const { error: vf } = await sb.rpc('buero_post_gesendet', { sendung });
    if(vf) console.error('[buero-post] verschickt, aber nicht vermerkt', vf.message);
    return sag(200, { ok: true });
  }catch(e){
    console.error('[buero-post]', e instanceof Error ? e.message : 'unbekannt');
    return nein(500, 'fehler');
  }
});
