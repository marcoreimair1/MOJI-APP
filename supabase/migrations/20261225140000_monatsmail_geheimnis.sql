-- ══════════════════════════════════════════════════════════════
--  Monats-Erinnerung: eigenes Kennwort statt Dienstschluessel
--
--  Bis 25.12.2026 trug der Zeitplan den alten service_role-Schluessel
--  im Klartext in cron.job.command, und cron.job_run_details hielt ihn
--  bei jedem Lauf noch einmal fest. Dieser Schluessel umgeht jeden
--  Zugriffsschutz und laesst sich nicht einzeln tauschen.
--
--  Jetzt wuerfelt die Datenbank selbst ein Kennwort und legt es in den
--  Vault. Der Zeitplan liest es erst beim Aufruf, die Funktion laesst es
--  von monatsmail_darf() pruefen. Niemand muss es kennen oder kopieren,
--  und es kann nur eines: die Monats-Erinnerung anstossen.
--
--  Neu wuerfeln:
--    select vault.update_secret(
--      (select id from vault.secrets where name = 'monatsmail_aufruf'),
--      encode(extensions.gen_random_bytes(32), 'hex'));
-- ══════════════════════════════════════════════════════════════

-- ─── 1 · Das Kennwort ─────────────────────────────────────────
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'monatsmail_aufruf') then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'monatsmail_aufruf',
      'Damit ruft der Zeitplan moji-monatsmail die Edge Function monatsmail');
  end if;
end $$;


-- ─── 2 · Die Pruefung — nur fuer den Dienst ───────────────────
create or replace function public.monatsmail_darf(geheim text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(length(geheim) = 64 and exists (
    select 1 from vault.decrypted_secrets s
     where s.name = 'monatsmail_aufruf' and s.decrypted_secret = geheim), false);
$$;
revoke all on function public.monatsmail_darf(text) from public, anon, authenticated;
grant execute on function public.monatsmail_darf(text) to service_role;


-- ─── 3 · Der Zeitplan liest das Kennwort aus dem Vault ────────
select cron.alter_job(
  j.jobid,
  command := $befehl$
  select net.http_post(
    url     := 'https://kzduwbmiytusvlbotrrr.supabase.co/functions/v1/monatsmail',
    headers := jsonb_build_object(
                 'Content-Type', 'application/json',
                 'x-moji-lauf',  (select decrypted_secret from vault.decrypted_secrets
                                   where name = 'monatsmail_aufruf')),
    body    := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $befehl$)
from cron.job j
where j.jobname = 'moji-monatsmail';


-- ─── 4 · Der alte Schluessel verschwindet aus den Protokollen ─
--  Die Laeufe selbst bleiben stehen, nur der Schluessel nicht.
update cron.job_run_details
   set command = regexp_replace(command, 'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+', '<entfernt>', 'g')
 where command ~ 'eyJ[A-Za-z0-9_-]+\.';


-- ─── Selbstpruefung ───────────────────────────────────────────
do $$
begin
  if exists (select 1 from cron.job where command ~ 'eyJ') then
    raise exception 'im Zeitplan steht noch ein Schluessel';
  end if;
  if exists (select 1 from cron.job_run_details where command ~ 'eyJ') then
    raise exception 'im Laufprotokoll steht noch ein Schluessel';
  end if;
  if not exists (select 1 from cron.job where jobname = 'moji-monatsmail' and active
                 and schedule = '10 5,6,8 1 * *'
                 and command like '%x-moji-lauf%' and command like '%timeout_milliseconds := 120000%') then
    raise exception 'Zeitplan nicht umgestellt';
  end if;
  if public.monatsmail_darf('falsch') or public.monatsmail_darf(null)
     or public.monatsmail_darf(repeat('0', 64)) then
    raise exception 'ein falsches Kennwort wird angenommen';
  end if;
  if not public.monatsmail_darf((select decrypted_secret from vault.decrypted_secrets
                                  where name = 'monatsmail_aufruf')) then
    raise exception 'das richtige Kennwort wird abgelehnt';
  end if;
  if has_function_privilege('anon', 'public.monatsmail_darf(text)', 'execute')
     or has_function_privilege('authenticated', 'public.monatsmail_darf(text)', 'execute') then
    raise exception 'die Pruefung ist von aussen aufrufbar';
  end if;
end $$;
