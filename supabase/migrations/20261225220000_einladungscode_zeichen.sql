-- ══════════════════════════════════════════════════════════════
--  Einladungscode: auch I, O, 0 und 1 erlaubt
--
--  Der gewuerfelte Code liess die vier Zeichen aus, weil man sie am
--  Telefon verwechselt. Marco moechte einen eigenen Code, den man sich
--  merkt (25.12.2026). Es bleiben genau 8 Zeichen, Grossbuchstaben und
--  Ziffern: so fragt die App ihn ab (zgRein), und so schreibt
--  firma_beitreten() ihn um, bevor verglichen wird.
--
--  Der Code selbst steht NICHT hier, das Repo ist oeffentlich.
-- ══════════════════════════════════════════════════════════════
alter table public.firmen drop constraint if exists firmen_code_check;
alter table public.firmen add  constraint firmen_code_check check (code ~ '^[A-Z0-9]{8}$');

do $$
begin
  if (select count(*) from pg_constraint
       where conrelid = 'public.firmen'::regclass and contype = 'c') <> 1 then
    raise exception 'auf firmen liegt nicht genau eine Regel fuer den Code';
  end if;
  if has_table_privilege('authenticated', 'public.firmen', 'select')
     or has_table_privilege('anon', 'public.firmen', 'select') then
    raise exception 'der Code ist von aussen lesbar';
  end if;
end $$;
