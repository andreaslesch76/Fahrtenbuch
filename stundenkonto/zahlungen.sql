-- Stundenkonto: Zahlungen an Mitarbeiter (nur für den Chef)
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken.
-- Voraussetzung: supabase.sql wurde schon ausgeführt (die Funktion is_chef kommt von dort).
-- Mitarbeiter sehen diese Tabelle nicht.

create table if not exists public.payments (
  id         text primary key,
  employee   text not null,
  date       date not null,
  amount     numeric(10,2) not null check (amount > 0),
  note       text not null default '',
  deleted    boolean not null default false,
  ts         bigint not null,
  updated_at timestamptz not null default now()
);
create index if not exists payments_date_idx on public.payments (date);

-- Ältere Stände dürfen neuere nicht überschreiben
create or replace function public.payments_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.ts < old.ts then
    return old;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists payments_guard on public.payments;
create trigger payments_guard before insert or update on public.payments
  for each row execute function public.payments_guard();

alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select, insert, update on public.payments to authenticated;

drop policy if exists "zahlungen lesen" on public.payments;
create policy "zahlungen lesen" on public.payments for select to authenticated
  using (public.is_chef());

drop policy if exists "zahlungen anlegen" on public.payments;
create policy "zahlungen anlegen" on public.payments for insert to authenticated
  with check (public.is_chef());

drop policy if exists "zahlungen ändern" on public.payments;
create policy "zahlungen ändern" on public.payments for update to authenticated
  using (public.is_chef()) with check (public.is_chef());

-- Gelöscht wird nicht wirklich: gelöschte Zahlungen werden als deleted = true markiert.
