-- ══════════════════════════════════════════════════════════════
--  Post ans Buero: die Arbeitszeitaufzeichnung direkt verschicken
--
--  Nach dem Export schickt MOJI das unterschriebene PDF auf Wunsch an
--  die Assistenz im Buero (Marco, 25.12.2026). Verschickt wird in der
--  Edge Function buero-post, hier steht nur, an wen und wie oft.
--
--  Vorname und Adresse stehen NICHT in dieser Datei — das Repo ist
--  oeffentlich. Eintragen und aendern: Supabase → Table Editor → firmen →
--  Spalten buero_name und buero_mail. Sind sie leer, gibt es den Knopf in
--  der App nicht.
--
--  Die App erfaehrt nur den Vornamen (buero_name()), die Adresse nie.
-- ══════════════════════════════════════════════════════════════

-- ─── 1 · An wen ───────────────────────────────────────────────
alter table public.firmen
  add column if not exists buero_name text,
  add column if not exists buero_mail text;
alter table public.firmen drop constraint if exists firmen_buero;
alter table public.firmen add constraint firmen_buero check (
  (buero_name is null and buero_mail is null)
  or (buero_name is not null and buero_mail is not null
      and buero_name ~ '^[[:alpha:]][[:alpha:] .''-]{0,39}$'
      and buero_mail ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$'));


-- ─── 2 · Der Vorname fuer die App ─────────────────────────────
create or replace function public.buero_name()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select f.buero_name
    from public.zugang z join public.firmen f on f.firma = z.firma
   where z.user_id = auth.uid();
$$;
revoke all on function public.buero_name() from public, anon;
grant execute on function public.buero_name() to authenticated;


-- ─── 3 · Das Versandbuch ──────────────────────────────────────
--  Nur was die Bremse braucht: wer und wann. Welche Monate darin waren,
--  steht hier nicht. Nach 30 Tagen loescht der naechste Versand die Zeile.
create table if not exists public.buero_post (
  kennung  uuid primary key,
  user_id  uuid not null references auth.users(id) on delete cascade,
  am       timestamptz not null default now(),
  versuche int not null default 1,
  gesendet timestamptz
);
create index if not exists buero_post_wer on public.buero_post (user_id, am);
alter table public.buero_post enable row level security;
revoke all on public.buero_post from anon, authenticated;


-- ─── 4 · Darf das hinaus? ─────────────────────────────────────
--  Aufruf nur durch die Edge Function. Antwort: stand und, wenn es hinaus
--  darf, Vorname und Adresse des Bueros.
--    ok          verschicken
--    schon       diese Sendung ist bereits hinaus (nochmal getippt)
--    zu_oft      zehn Sendungen am Tag oder fuenf Versuche je Sendung
--    kein_buero  kein Zugang oder kein Buero eingetragen
create or replace function public.buero_post_anmelden(wer uuid, sendung uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  f record;
  p public.buero_post%rowtype;
begin
  select fi.buero_name as name, fi.buero_mail as mail into f
    from public.zugang z join public.firmen fi on fi.firma = z.firma
   where z.user_id = wer and fi.buero_mail is not null;
  if not found then
    return jsonb_build_object('stand', 'kein_buero');
  end if;

  -- Nacheinander statt gleichzeitig, sonst zaehlte die Bremse falsch.
  perform pg_advisory_xact_lock(hashtextextended('buero-post ' || wer::text, 0));
  delete from public.buero_post b where b.am < now() - interval '30 days';

  select * into p from public.buero_post b where b.kennung = sendung;
  if found then
    if p.user_id <> wer then return jsonb_build_object('stand', 'zu_oft'); end if;
    if p.gesendet is not null then return jsonb_build_object('stand', 'schon', 'name', f.name); end if;
    if p.versuche >= 5 then return jsonb_build_object('stand', 'zu_oft'); end if;
    update public.buero_post b set versuche = b.versuche + 1 where b.kennung = sendung;
  else
    if (select count(*) from public.buero_post b
         where b.user_id = wer and b.am > now() - interval '24 hours') >= 10 then
      return jsonb_build_object('stand', 'zu_oft');
    end if;
    insert into public.buero_post (kennung, user_id) values (sendung, wer);
  end if;
  return jsonb_build_object('stand', 'ok', 'name', f.name, 'mail', f.mail);
end;
$$;
revoke all on function public.buero_post_anmelden(uuid, uuid) from public, anon, authenticated;
grant execute on function public.buero_post_anmelden(uuid, uuid) to service_role;

create or replace function public.buero_post_gesendet(sendung uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.buero_post b set gesendet = now() where b.kennung = sendung;
$$;
revoke all on function public.buero_post_gesendet(uuid) from public, anon, authenticated;
grant execute on function public.buero_post_gesendet(uuid) to service_role;


-- ─── Selbstpruefung ───────────────────────────────────────────
--  Mit einem erfundenen Konto und einer erfundenen Firma, danach alles
--  zurueck. Scheitert etwas, wird die Migration nicht wirksam.
do $$
declare
  ich   uuid := gen_random_uuid();
  wer_a uuid := gen_random_uuid();
  s     uuid := gen_random_uuid();
  vor   bigint := (select count(*) from public.firmen);
  j     jsonb;
  i     int;
  rolle text := current_user;
begin
  if has_table_privilege('authenticated', 'public.firmen', 'select')
     or has_table_privilege('authenticated', 'public.buero_post', 'select')
     or has_table_privilege('anon', 'public.buero_post', 'select')
     or has_function_privilege('anon', 'public.buero_name()', 'execute')
     or has_function_privilege('authenticated', 'public.buero_post_anmelden(uuid, uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.buero_post_gesendet(uuid)', 'execute') then
    raise exception 'Buero oder Versandbuch sind von aussen erreichbar';
  end if;

  begin
    insert into auth.users (id, email) values
      (ich,   'probe-' || ich   || '@test.invalid'),
      (wer_a, 'probe-' || wer_a || '@test.invalid');

    -- a) Ohne Zugang: kein Name, kein Versand.
    j := public.buero_post_anmelden(ich, s);
    if j->>'stand' <> 'kein_buero' or j ? 'mail' then raise exception 'ohne Zugang: %', j; end if;

    -- b) Mit Zugang, aber ohne eingetragenes Buero: ebenso.
    insert into public.firmen (firma, code) values ('probe-firma', 'PRBE2345');
    insert into public.zugang (user_id, firma) values (ich, 'probe-firma'), (wer_a, 'probe-firma');
    if public.buero_post_anmelden(ich, s)->>'stand' <> 'kein_buero' then raise exception 'ohne Buero liesse sich senden'; end if;

    -- c) Halbe oder krumme Eintraege nimmt die Tabelle nicht.
    begin
      update public.firmen set buero_name = 'Probe' where firma = 'probe-firma';
      raise exception using errcode = 'P0101', message = 'Name ohne Adresse ging durch';
    exception when check_violation then null; end;
    begin
      update public.firmen set buero_name = 'Probe', buero_mail = 'a@b.test, c@d.test' where firma = 'probe-firma';
      raise exception using errcode = 'P0101', message = 'zwei Adressen gingen durch';
    exception when check_violation then null; end;

    -- d) Mit Buero: die App sieht den Vornamen, sonst nichts.
    update public.firmen set buero_name = 'Probe', buero_mail = 'buero@test.invalid' where firma = 'probe-firma';
    perform set_config('request.jwt.claims', json_build_object('sub', ich, 'role', 'authenticated')::text, true);
    set local role authenticated;
    if public.buero_name() is distinct from 'Probe' then raise exception 'die App erfaehrt den Vornamen nicht'; end if;
    execute format('set local role %I', rolle);

    -- e) Senden, nochmal tippen, fremde Kennung.
    j := public.buero_post_anmelden(ich, s);
    if j->>'stand' <> 'ok' or j->>'mail' <> 'buero@test.invalid' then raise exception 'anmelden: %', j; end if;
    if public.buero_post_anmelden(wer_a, s)->>'stand' <> 'zu_oft' then raise exception 'fremde Kennung ging durch'; end if;
    perform public.buero_post_gesendet(s);
    if public.buero_post_anmelden(ich, s)->>'stand' <> 'schon' then raise exception 'dieselbe Sendung ginge doppelt'; end if;

    -- f) Die Bremse: zehn am Tag, dann Schluss — je Person.
    for i in 1..9 loop
      if public.buero_post_anmelden(ich, gen_random_uuid())->>'stand' <> 'ok' then raise exception 'zu frueh gebremst (%)', i; end if;
    end loop;
    if public.buero_post_anmelden(ich, gen_random_uuid())->>'stand' <> 'zu_oft' then raise exception 'die Bremse greift nicht'; end if;
    if public.buero_post_anmelden(wer_a, gen_random_uuid())->>'stand' <> 'ok' then raise exception 'die Bremse trifft andere'; end if;

    raise exception using errcode = 'P0100', message = 'probe zurueck';
  exception when sqlstate 'P0100' then
    null;
  end;

  if exists (select 1 from auth.users where id in (ich, wer_a))
     or (select count(*) from public.firmen) <> vor
     or exists (select 1 from public.buero_post) then
    raise exception 'Probe nicht zurueckgerollt';
  end if;
end $$;
