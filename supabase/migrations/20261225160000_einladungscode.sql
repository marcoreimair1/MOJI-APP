-- ══════════════════════════════════════════════════════════════
--  Einladungscode: nicht mehr jede Adresse kommt ins Team
--
--  Bis 25.12.2026 wurde jedes neue Konto von selbst Mitglied bei
--  Miller Optik (Spaltenvorgabe und Ausloeser) und sah damit Vornamen,
--  Filialen, Stufen und "zuletzt online" aller. Ein Konto bekommt aber,
--  wer irgendeine Mailadresse hat.
--
--  Jetzt entscheidet eine eigene Tabelle, wer dazugehoert:
--    firmen           je Firma ein Einladungscode
--    zugang           wer zu welcher Firma gehoert — die einzige Quelle
--    zugang_versuche  falsche Codes, gegen das Durchprobieren
--  Hinein fuehrt nur firma_beitreten(code). Wer schon da ist, bleibt da.
--
--  Den Code wuerfelt die Datenbank. Er steht NICHT in dieser Datei — das
--  Repo ist oeffentlich. Ansehen und aendern: Supabase → Table Editor →
--  firmen → Spalte code (8 Zeichen, ohne I, O, 0 und 1).
-- ══════════════════════════════════════════════════════════════

-- ─── 1 · Tabellen ─────────────────────────────────────────────
create table if not exists public.firmen (
  firma     text primary key,
  code      text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  geaendert timestamptz not null default now()
);
create table if not exists public.zugang (
  user_id uuid primary key references auth.users(id) on delete cascade,
  firma   text not null references public.firmen(firma),
  seit    timestamptz not null default now()
);
create table if not exists public.zugang_versuche (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  zeit    timestamptz not null default now()
);
create index if not exists zugang_versuche_wer on public.zugang_versuche (user_id, zeit);

-- Kein Zugriff von aussen: gelesen und geschrieben wird nur ueber die
-- Funktionen unten.
alter table public.firmen          enable row level security;
alter table public.zugang          enable row level security;
alter table public.zugang_versuche enable row level security;
revoke all on public.firmen, public.zugang, public.zugang_versuche from anon, authenticated;


-- ─── 2 · Die Firma mit einem gewuerfelten Code ────────────────
--  32 Zeichen, die man am Telefon nicht verwechselt; 8 davon sind
--  rund eine Billion Moeglichkeiten.
insert into public.firmen (firma, code)
select 'miller-optik',
       string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', (get_byte(z.b, i) & 31) + 1, 1), '' order by i)
  from (select extensions.gen_random_bytes(8) as b) z, generate_series(0, 7) i
on conflict (firma) do nothing;


-- ─── 3 · Wer schon da ist, gehoert dazu ───────────────────────
insert into public.zugang (user_id, firma, seit)
  select m.user_id, m.firma, m.angelegt from public.mitglieder m
  on conflict (user_id) do nothing;
insert into public.zugang (user_id, firma)
  select r.user_id, 'miller-optik' from public.records r
  on conflict (user_id) do nothing;


-- ─── 4 · Meine Firma: ab jetzt aus zugang ─────────────────────
create or replace function public.meine_firma()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select z.firma from public.zugang z where z.user_id = auth.uid();
$$;
revoke all on function public.meine_firma() from public, anon;
grant execute on function public.meine_firma() to authenticated;


-- ─── 5 · Beitreten ────────────────────────────────────────────
--  Antwort als Wort statt als Fehler: ein Fehler wuerde den Eintrag in
--  zugang_versuche mit zurueckrollen, und die Bremse griffe nie.
create or replace function public.firma_beitreten(code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  f   text;
begin
  if ich is null then
    raise exception 'nicht angemeldet';
  end if;
  -- Nacheinander statt gleichzeitig, sonst liefen viele Versuche
  -- auf einmal an der Zaehlung vorbei.
  perform pg_advisory_xact_lock(hashtextextended(ich::text, 0));

  if exists (select 1 from public.zugang z where z.user_id = ich) then
    return 'ok';
  end if;
  if (select count(*) from public.zugang_versuche v
       where v.user_id = ich and v.zeit > now() - interval '1 hour') >= 10 then
    return 'zu_oft';
  end if;

  select fi.firma into f from public.firmen fi
   where fi.code = upper(regexp_replace(coalesce(firma_beitreten.code, ''), '[^A-Za-z0-9]', '', 'g'));
  if f is null then
    insert into public.zugang_versuche (user_id) values (ich);
    return 'falsch';
  end if;

  insert into public.zugang (user_id, firma) values (ich, f) on conflict (user_id) do nothing;
  delete from public.zugang_versuche v where v.user_id = ich;
  return 'ok';
end;
$$;
revoke all on function public.firma_beitreten(text) from public, anon;
grant execute on function public.firma_beitreten(text) to authenticated;


-- ─── 6 · Regeln: ohne Zugang keine Zeile ──────────────────────
drop policy if exists mitglieder_anlegen on public.mitglieder;
create policy mitglieder_anlegen on public.mitglieder
  for insert to authenticated
  with check (user_id = auth.uid() and firma = public.meine_firma());

drop policy if exists mitglieder_aendern on public.mitglieder;
create policy mitglieder_aendern on public.mitglieder
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and firma = public.meine_firma());

-- Lesen, Aendern und Loeschen der eigenen Zeile bleiben, wie sie sind.
drop policy if exists "eigene Zeile anlegen" on public.records;
create policy "eigene Zeile anlegen" on public.records
  for insert to authenticated
  with check (auth.uid() = user_id and public.meine_firma() is not null);


-- ─── 7 · Der Ausloeser macht niemanden mehr zum Mitglied ──────
create or replace function public.mitglied_nachziehen()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d  jsonb;
  vn text;
  av smallint;
  f  text;
begin
  begin
    -- Seit 25.12.2026: nur wer Zugang hat, steht in der Namensliste.
    select z.firma into f from public.zugang z where z.user_id = new.user_id;
    if f is null then
      return new;
    end if;

    d  := new.data::jsonb;
    vn := btrim(coalesce(d->>'vorname', ''));
    -- Ohne Namen kein Eintrag: wer den Funnel nie beendet hat, gehoert
    -- nicht in eine Namensliste.
    if vn = '' then
      return new;
    end if;

    -- Fehlt die Nummer, bleibt sie NULL — und unten stehen lassen statt
    -- ueberschreiben.
    av := nullif(d->>'avatar', '')::smallint;

    insert into public.mitglieder (user_id, firma, vorname, kuerzel, avatar, filiale, stufe, zuletzt)
    values (
      new.user_id,
      f,
      vn,
      upper(left(btrim(coalesce(d->>'nachname', '')), 1)),
      coalesce(av, 1),              -- eine neue Zeile braucht irgendeinen Wert
      btrim(coalesce(d->>'filiale', '')),
      public.moji_stufe(d),
      now()
    )
    on conflict (user_id) do update set
      vorname = excluded.vorname,
      kuerzel = excluded.kuerzel,
      avatar  = coalesce(av, public.mitglieder.avatar),
      filiale = excluded.filiale,
      stufe   = excluded.stufe,
      -- Seit 27.09.2026: nur wenn die Person selbst speichert. Eine
      -- Migration oder der Dienst ist niemand, der online war.
      zuletzt = case when auth.uid() = new.user_id
                     then greatest(public.mitglieder.zuletzt, excluded.zuletzt)
                     else public.mitglieder.zuletzt end;
  exception when others then
    -- Der Ausloeser darf das Sichern der Arbeitszeit niemals blockieren.
    raise warning 'mitglied_nachziehen: %', sqlerrm;
  end;
  return new;
end;
$$;


-- ─── Selbstpruefung ───────────────────────────────────────────
--  Spielt den ganzen Weg mit einem erfundenen Konto durch und rollt es
--  danach zurueck. Scheitert etwas, wird die Migration nicht wirksam.
do $$
declare
  fremd  uuid := gen_random_uuid();
  zeilen bigint;
  dabei  bigint := (select count(*) from public.mitglieder);
  echt   text   := (select code from public.firmen where firma = 'miller-optik');
  wort   text;
  i      int;
  wer    text := current_user;   -- die CLI meldet sich mit einer eigenen Rolle an,
                                 -- „reset role“ fuehrte dorthin statt hierher zurueck
begin
  if echt is null or echt !~ '^[A-HJ-NP-Z2-9]{8}$' then
    raise exception 'kein gueltiger Einladungscode';
  end if;
  if exists (select 1 from public.mitglieder m left join public.zugang z using (user_id) where z.user_id is null)
     or exists (select 1 from public.records r left join public.zugang z using (user_id) where z.user_id is null) then
    raise exception 'jemand Bestehendes haette keinen Zugang mehr';
  end if;
  if has_table_privilege('authenticated', 'public.firmen', 'select')
     or has_table_privilege('anon', 'public.firmen', 'select')
     or has_table_privilege('authenticated', 'public.zugang', 'insert')
     or has_function_privilege('anon', 'public.firma_beitreten(text)', 'execute') then
    raise exception 'Code oder Zugang sind von aussen erreichbar';
  end if;

  begin
    insert into auth.users (id, email) values (fremd, 'probe-' || fremd || '@test.invalid');
    perform set_config('request.jwt.claims', json_build_object('sub', fremd, 'role', 'authenticated')::text, true);
    set local role authenticated;

    -- a) Ohne Code: nichts zu sehen, nichts anzulegen.
    select count(*) into zeilen from public.mitglieder;
    if zeilen <> 0 then raise exception 'ohne Code sind % Zeilen sichtbar', zeilen; end if;
    begin
      insert into public.records (user_id, data) values (fremd, '{"vorname":"Probe"}');
      raise exception using errcode = 'P0101', message = 'ohne Code liess sich ein Datensatz anlegen';
    exception when insufficient_privilege then null; end;
    begin
      insert into public.mitglieder (user_id, vorname) values (fremd, 'Probe');
      raise exception using errcode = 'P0101', message = 'ohne Code kam jemand in die Liste';
    exception when insufficient_privilege then null; end;

    -- b) Falsche Codes: zehnmal nein, dann ist fuer eine Stunde Schluss —
    --    auch fuer den richtigen.
    for i in 1..10 loop
      wort := public.firma_beitreten('FALSCH' || i);
      if wort <> 'falsch' then raise exception 'falscher Code ergab %', wort; end if;
    end loop;
    if public.firma_beitreten(echt) <> 'zu_oft' then raise exception 'die Bremse greift nicht'; end if;

    -- c) Mit Code: drin, auch klein geschrieben und mit Strich.
    execute format('set local role %I', wer);
    delete from public.zugang_versuche where user_id = fremd;
    set local role authenticated;
    wort := public.firma_beitreten(lower(substr(echt, 1, 4)) || '-' || substr(echt, 5));
    if wort <> 'ok' then raise exception 'der richtige Code ergab %', wort; end if;
    insert into public.records (user_id, data) values (fremd, '{"vorname":"Probe"}');
    select count(*) into zeilen from public.mitglieder;
    if zeilen <> dabei + 1 then raise exception 'mit Code % statt % Zeilen', zeilen, dabei + 1; end if;
    select count(*) into zeilen from public.records;
    if zeilen <> 1 then raise exception 'fremde Datensaetze sichtbar: %', zeilen; end if;

    execute format('set local role %I', wer);
    raise exception using errcode = 'P0100', message = 'probe zurueck';
  exception when sqlstate 'P0100' then
    null;
  end;

  if exists (select 1 from auth.users where id = fremd)
     or (select count(*) from public.mitglieder) <> dabei then
    raise exception 'Probe nicht zurueckgerollt';
  end if;
end $$;
