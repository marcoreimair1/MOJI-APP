-- ══════════════════════════════════════════════════════════════
--  Form und Laenge der Profile
--
--  Jede Person schreibt ihr Profil selbst, und die Datenbank nahm bisher
--  alles an. Ein Vorname aus einer Zahl oder mit tausend Zeichen landete
--  so in der Namensliste und in der Monatsmail.
--
--  Bewusst weit gefasst: die Regeln sollen Unsinn abhalten, aber niemals
--  das Sichern der Arbeitszeit. Das groesste Profil hatte am 25.12.2026
--  rund 9.400 Zeichen; erlaubt sind 500.000. Die App laesst bei Namen
--  60 Zeichen zu, erlaubt sind 100.
-- ══════════════════════════════════════════════════════════════

alter table public.records drop constraint if exists records_form;
alter table public.records add constraint records_form check (
      jsonb_typeof(data) = 'object'
  and length(data::text) <= 500000
  and coalesce(jsonb_typeof(data->'vorname'),  'null') in ('string', 'null')
  and coalesce(jsonb_typeof(data->'nachname'), 'null') in ('string', 'null')
  and coalesce(jsonb_typeof(data->'mailOk'),   'null') in ('boolean', 'null')
  and coalesce(jsonb_typeof(data->'exp'),      'null') in ('object', 'null')
  and coalesce(length(data->>'vorname'),  0) <= 100
  and coalesce(length(data->>'nachname'), 0) <= 100
);

alter table public.mitglieder drop constraint if exists mitglieder_form;
alter table public.mitglieder add constraint mitglieder_form check (
      length(vorname) <= 100
  and length(coalesce(kuerzel, '')) <= 4
  and length(coalesce(filiale, '')) <= 100
);

-- ─── Selbstpruefung ───────────────────────────────────────────
do $$
declare
  wer    uuid := (select user_id from public.records limit 1);
  vorher text := (select md5(string_agg(user_id::text || data::text, '' order by user_id)) from public.records);
  krumm  jsonb;
begin
  if wer is not null then
    -- mailStand gehoert dazu: ohne ihn stellt records_zustimmung_halten
    -- die alte Zustimmung wieder her, und die Regel saehe nie das "ja".
    foreach krumm in array array['{"vorname":12}', '{"vorname":{"a":1}}', '{"mailOk":"ja","mailStand":2}', '{"exp":"x"}', '[]',
                                 jsonb_build_object('vorname', repeat('x', 101))::text]::jsonb[] loop
      begin
        update public.records set data = krumm where user_id = wer;
        raise exception using errcode = 'P0101', message = 'angenommen: ' || left(krumm::text, 40);
      exception when check_violation then null; end;
    end loop;
  end if;
  if (select md5(string_agg(user_id::text || data::text, '' order by user_id)) from public.records) is distinct from vorher then
    raise exception 'ein Profil hat sich veraendert';
  end if;
end $$;
