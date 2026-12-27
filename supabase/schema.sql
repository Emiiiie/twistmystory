-- Twist My Story — database structure (beta).
-- Paste this whole file in Supabase → SQL Editor → New query → Run. It can be run again safely.

-- ───────────── Profiles: one row per account ─────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- A profile is created automatically with each new account (first name given at sign-up).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, last_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'first_name', ''), coalesce(new.raw_user_meta_data ->> 'last_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ───────────── Stories ─────────────
-- `data` holds the whole story (title, chapters, turn, deadline…) as seen by its creator (the owner):
-- "me" = owner, "partner" = co-author. The app flips it for the co-author.
create table if not exists public.stories (
  id text primary key check (char_length(id) between 10 and 64),
  owner_id uuid references auth.users (id) on delete set null,
  coauthor_id uuid references auth.users (id) on delete set null,
  data jsonb not null,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists stories_owner_idx on public.stories (owner_id);
create index if not exists stories_coauthor_idx on public.stories (coauthor_id);
alter table public.stories enable row level security;

drop policy if exists "members read" on public.stories;
create policy "members read" on public.stories for select using (auth.uid() = owner_id or auth.uid() = coauthor_id);
drop policy if exists "owner creates" on public.stories;
create policy "owner creates" on public.stories for insert with check (auth.uid() = owner_id);
drop policy if exists "members update" on public.stories;
create policy "members update" on public.stories for update
  using (auth.uid() = owner_id or auth.uid() = coauthor_id)
  with check (auth.uid() = owner_id or auth.uid() = coauthor_id);

create or replace function public.touch_story() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists stories_touch on public.stories;
create trigger stories_touch before update on public.stories for each row execute function public.touch_story();

-- ───────────── Access for signed-in people (row rules above still apply) ─────────────
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.stories to authenticated;

-- ───────────── Invitation link (/j/<id>) ─────────────
-- What the invitation page may show, without being a member yet.
create or replace function public.get_invite(p_id text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s public.stories;
begin
  select * into s from public.stories where id = p_id;
  if not found then return null; end if;
  return jsonb_build_object(
    'data', s.data,
    'taken', s.coauthor_id is not null and s.coauthor_id is distinct from auth.uid(),
    'mine', s.owner_id = auth.uid(),
    'joined', s.coauthor_id = auth.uid()
  );
end $$;

-- The signed-in visitor becomes the co-author: their name goes in, their turn clock starts.
create or replace function public.accept_invite(p_id text, p_name text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.stories; d jsonb; col text; now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into s from public.stories where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if s.owner_id = auth.uid() or s.coauthor_id = auth.uid() then return jsonb_build_object('ok', true); end if;
  if s.coauthor_id is not null then return jsonb_build_object('ok', false, 'reason', 'taken'); end if;
  d := s.data;
  col := case when d #>> '{colors,me}' = 'sky' then 'amber-1' else 'sky' end;
  d := d || jsonb_build_object(
    'acceptedNew', true,
    'joinedNew', true,
    'partner', jsonb_build_object('name', left(coalesce(nullif(trim(p_name), ''), 'Coauteur'), 60), 'g', 'f', 'uid', auth.uid()),
    'colors', coalesce(d -> 'colors', '{}'::jsonb) || jsonb_build_object('partner', col),
    'deadline', now_ms + coalesce((d ->> 'period')::bigint, 7) * 86400000,
    'turn', case when jsonb_array_length(coalesce(d -> 'chapters', '[]'::jsonb)) > 0 then 'partner' else coalesce(d ->> 'turn', 'me') end
  );
  update public.stories set coauthor_id = auth.uid(), data = d, version = version + 1 where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- ───────────── Public reading page (/r/<id>) ─────────────
-- Only validated passages are stored in a story (drafts live in the private drafts table below).
create or replace function public.get_public_story(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select data #- '{partner,uid}' #- '{owner,uid}' from public.stories where id = p_id;
$$;

grant execute on function public.get_invite(text) to anon, authenticated;
grant execute on function public.accept_invite(text, text) to authenticated;
grant execute on function public.get_public_story(text) to anon, authenticated;

-- ───────────── Declining an invitation from a past co-author ─────────────
create or replace function public.decline_invite(p_id text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.stories
     set coauthor_id = null,
         data = jsonb_set(data, '{partner}', ((data -> 'partner') - 'invited' - 'uid') || '{"declined": true}'::jsonb),
         version = version + 1
   where id = p_id and coauthor_id = auth.uid() and coalesce((data #>> '{partner,invited}')::boolean, false);
end $$;
grant execute on function public.decline_invite(text) to authenticated;

-- ───────────── E-mails (step 3) ─────────────
-- Language and reminder preference of each person.
alter table public.profiles add column if not exists lang text not null default 'fr';
alter table public.profiles add column if not exists no_reminders boolean not null default false;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, last_name, lang)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'first_name', ''), coalesce(new.raw_user_meta_data ->> 'last_name', ''),
          case when new.raw_user_meta_data ->> 'lang' = 'en' then 'en' else 'fr' end)
  on conflict (id) do nothing;
  return new;
end $$;

-- Inactive accounts: last time the person opened the app, and when they were warned that their account
-- would be deleted (after 3 years without any visit, 30 days after the warning). See sweepInactive in lib/server.ts.
alter table public.profiles add column if not exists last_seen_at timestamptz not null default now();
alter table public.profiles add column if not exists inactivity_warned_at timestamptz;

-- Each e-mail is sent once: this log is only read and written by the server (secret key).
create table if not exists public.notifications (
  story_id text not null,
  kind text not null,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (story_id, kind, key)
);
alter table public.notifications enable row level security;

-- The server (secret key) reads stories and profiles and writes the e-mail log.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.profiles, public.stories, public.notifications to service_role;

-- ───────────── Drafts: private to their writer ─────────────
-- A passage being written but not yet validated. Only its writer can read it (never the co-author),
-- so it follows them on every device. An emptied draft stays as an empty row.
create table if not exists public.drafts (
  user_id uuid not null references auth.users (id) on delete cascade,
  story_id text not null check (char_length(story_id) between 1 and 64),
  html text not null default '' check (char_length(html) <= 200000),
  saved_at bigint not null default 0,
  primary key (user_id, story_id)
);
alter table public.drafts enable row level security;
drop policy if exists "own drafts" on public.drafts;
create policy "own drafts" on public.drafts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.drafts to authenticated;

-- ───────────── Notes: short private words between the two authors ─────────────
-- Never part of the story: they live in their own table, so the public reading page can't show them.
-- Only the story's two authors can read them. A note can be changed or deleted by its writer until the
-- other author has read it (edit_note / delete_note below); the person who receives it can only mark it as read. Notes go away with the story, or with their writer's account.
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  story_id text not null references public.stories (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists notes_story_idx on public.notes (story_id, created_at);
create index if not exists notes_author_idx on public.notes (author_id);
alter table public.notes enable row level security;

drop policy if exists "authors read notes" on public.notes;
create policy "authors read notes" on public.notes for select using (
  exists (select 1 from public.stories s where s.id = story_id and auth.uid() in (s.owner_id, s.coauthor_id))
);
-- Sending needs both authors in the story: nobody would read the note otherwise.
drop policy if exists "authors send notes" on public.notes;
create policy "authors send notes" on public.notes for insert with check (
  author_id = auth.uid()
  and exists (select 1 from public.stories s where s.id = story_id and s.owner_id is not null and s.coauthor_id is not null and auth.uid() in (s.owner_id, s.coauthor_id))
);
drop policy if exists "receiver marks notes read" on public.notes;
create policy "receiver marks notes read" on public.notes for update
  using (author_id <> auth.uid() and exists (select 1 from public.stories s where s.id = story_id and auth.uid() in (s.owner_id, s.coauthor_id)))
  with check (author_id <> auth.uid());

revoke all on public.notes from anon, authenticated;
grant select on public.notes to authenticated;
grant insert (id, story_id, author_id, body) on public.notes to authenticated;
grant update (read_at) on public.notes to authenticated;
grant select, insert, update, delete on public.notes to service_role;

-- Change or delete one's own note, only while the other author hasn't read it. False if it is too late.
create or replace function public.edit_note(note_id uuid, new_body text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.notes set body = new_body where id = note_id and author_id = auth.uid() and read_at is null;
  return found;
end $$;
create or replace function public.delete_note(note_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.notes where id = note_id and author_id = auth.uid() and read_at is null;
  return found;
end $$;
revoke all on function public.edit_note(uuid, text), public.delete_note(uuid) from public, anon;
grant execute on function public.edit_note(uuid, text), public.delete_note(uuid) to authenticated;
