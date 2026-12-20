-- Stundenkonto: Datenbank für Supabase
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken.
-- Die E-Mail-Adresse unten ist das Chef-Konto: nur dieses Konto sieht die Stunden aller Mitarbeiter.

create table if not exists public.entries (
  id         text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  employee   text not null default '',
  date       date not null,
  site       text not null default '',
  task       text not null default '',
  "from"     text not null default '',
  "to"       text not null default '',
  pause      numeric not null default 0,
  hours      numeric not null check (hours >= 0 and hours <= 24),
  deleted    boolean not null default false,
  ts         bigint not null,
  updated_at timestamptz not null default now()
);
create index if not exists entries_date_idx on public.entries (date);
create index if not exists entries_user_ts_idx on public.entries (user_id, ts);

-- Chef erkennen (an der E-Mail-Adresse des angemeldeten Kontos)
create or replace function public.is_chef() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(lower(auth.jwt() ->> 'email') = 'a.lesch@t-online.de', false)
$$;

-- Ältere Stände dürfen neuere nicht überschreiben; user_id ist fest
create or replace function public.entries_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
    if new.ts < old.ts then
      return old;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists entries_guard on public.entries;
create trigger entries_guard before insert or update on public.entries
  for each row execute function public.entries_guard();

-- Zugriffsregeln: jeder Mitarbeiter nur seine eigenen Zeilen, der Chef liest alle
alter table public.entries enable row level security;
revoke all on public.entries from anon;
grant select, insert, update on public.entries to authenticated;

drop policy if exists "eigene oder chef lesen" on public.entries;
create policy "eigene oder chef lesen" on public.entries for select to authenticated
  using (user_id = auth.uid() or public.is_chef());

drop policy if exists "eigene anlegen" on public.entries;
create policy "eigene anlegen" on public.entries for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "eigene ändern" on public.entries;
create policy "eigene ändern" on public.entries for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());


-- ---------------------------------------------------------------
-- Notizen (z. B. "Für morgen brauchen wir noch Nägel und Schrauben")
create table if not exists public.notes (
  id         text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  employee   text not null default '',
  date       date not null,
  site       text not null default '',
  text       text not null default '',
  done       boolean not null default false,
  done_at    timestamptz,
  deleted    boolean not null default false,
  ts         bigint not null,
  updated_at timestamptz not null default now()
);
create index if not exists notes_open_idx on public.notes (done, deleted);
create index if not exists notes_user_idx on public.notes (user_id, updated_at);

-- Mitarbeiter ändern ihre eigenen Notizen; der Chef darf nur "erledigt" setzen
create or replace function public.notes_guard() returns trigger
language plpgsql set search_path = '' as $$
declare d boolean;
begin
  if tg_op = 'UPDATE' then
    if auth.uid() is distinct from old.user_id then
      d := new.done;
      new := old;
      new.done := d;
      new.ts := old.ts + 1;
    else
      new.user_id := old.user_id;
      if new.ts < old.ts then
        return old;
      end if;
    end if;
    if new.done and not old.done then new.done_at := now(); end if;
    if not new.done then new.done_at := null; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists notes_guard on public.notes;
create trigger notes_guard before insert or update on public.notes
  for each row execute function public.notes_guard();

alter table public.notes enable row level security;
revoke all on public.notes from anon;
grant select, insert, update on public.notes to authenticated;

drop policy if exists "notizen lesen" on public.notes;
create policy "notizen lesen" on public.notes for select to authenticated
  using (user_id = auth.uid() or public.is_chef());

drop policy if exists "notizen anlegen" on public.notes;
create policy "notizen anlegen" on public.notes for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "notizen ändern" on public.notes;
create policy "notizen ändern" on public.notes for update to authenticated
  using (user_id = auth.uid() or public.is_chef())
  with check (user_id = auth.uid() or public.is_chef());

-- Löschen gibt es nicht: gelöschte Einträge und Notizen werden als deleted = true markiert.
