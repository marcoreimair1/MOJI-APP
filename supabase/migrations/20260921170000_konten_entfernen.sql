-- ══════════════════════════════════════════════════════════════════
--  Zwei Konten entfernen
--
--  Ein Doppelkonto und ein Testkonto. Die Migration ist seit 21.09.2026
--  gelaufen; die Mailadressen stehen seit 25.12.2026 nicht mehr hier,
--  weil das Projekt oeffentlich ist. Auf einer leeren Datenbank findet
--  sie nichts und hoert gleich wieder auf.
--
--  Nachgesehen vor dem Loeschen: beide seit August nicht mehr
--  angemeldet, je 5 Monate im Buch und NULL abgegebene Monate. Es
--  geht also kein Nachweis verloren, nur Dienstzeiten, die nie zu
--  einem PDF geworden sind.
--
--  Geloescht wird von den Blaettern zur Wurzel: erst die Becher, dann
--  die oeffentliche Zeile, dann das Profil, zuletzt das Konto. Die
--  Fremdschluessel haetten das Meiste mitgenommen, aber eine Loeschung
--  soll man lesen koennen, nicht erraten muessen.
--
--  Die Selbstpruefung am Ende laesst die Migration scheitern, falls
--  etwas stehen bleibt — dann wird alles zurueckgerollt.
-- ══════════════════════════════════════════════════════════════════

do $$
declare
  ids uuid[];
  n   integer;
begin
  select array_agg(id) into ids
    from auth.users
   where email in ('doppelkonto@entfernt.invalid', 'testkonto@entfernt.invalid');

  if ids is null then
    raise notice 'Beide Konten sind bereits weg.';
    return;
  end if;

  delete from public.tee        where a = any(ids) or b = any(ids);
  delete from public.mitglieder where user_id = any(ids);
  delete from public.records    where user_id = any(ids);
  delete from auth.users        where id = any(ids);

  select count(*) into n from auth.users where id = any(ids);
  if n > 0 then
    raise exception 'Konten liessen sich nicht loeschen (% uebrig)', n;
  end if;

  select count(*) into n
    from public.mitglieder m where m.user_id = any(ids);
  if n > 0 then
    raise exception 'Zeilen in mitglieder uebrig (%)', n;
  end if;

  raise notice 'Zwei Konten entfernt.';
end $$;
