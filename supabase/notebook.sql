-- Twist My Story — the notebook shared by the two authors of a story ("Carnet à deux"), outside the story.
-- Paste this whole file in Supabase → SQL Editor → New query → Run. It can be run again safely.
-- Run supabase/schema.sql first (already done on the beta). Until this file is run, the app hides the notebook.

-- One row once a notebook has been opened for a story. `hidden`: the authors who switched it off for themselves.
create table if not exists public.notebooks (
  story_id text primary key references public.stories (id) on delete cascade,
  opened_by uuid references auth.users (id) on delete set null,
  hidden uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

-- `doc`: the page (see components/app/notebookDoc.js). `rev` goes up by 1 at each change: a save only goes
-- through if nobody saved in between (otherwise the app merges both texts and tries again).
-- `added`: { author id: rev at which they last added something }, for the "something new" dots.
create table if not exists public.notebook_pages (
  id uuid primary key default gen_random_uuid(),
  story_id text not null references public.stories (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 60),
  doc jsonb not null default '[{"k":"p","r":[]}]'::jsonb check (octet_length(doc::text) <= 600000),
  rev integer not null default 1,
  added jsonb not null default '{}'::jsonb check (octet_length(added::text) <= 1000),
  pos double precision not null default 0,
  hue integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists notebook_pages_story_idx on public.notebook_pages (story_id);

-- What each author last saw of each page (only they can read it): the rest glows.
create table if not exists public.notebook_seen (
  user_id uuid not null references auth.users (id) on delete cascade,
  page_id uuid not null references public.notebook_pages (id) on delete cascade,
  rev integer not null default 0,
  doc jsonb not null check (octet_length(doc::text) <= 600000),
  primary key (user_id, page_id)
);
create index if not exists notebook_seen_page_idx on public.notebook_seen (page_id);

-- Safety net: earlier versions of a page (one every 10 minutes of writing at most), kept 30 days. Read by nobody in the app.
create table if not exists public.notebook_versions (
  id bigint generated always as identity primary key,
  page_id uuid not null references public.notebook_pages (id) on delete cascade,
  rev integer not null,
  name text not null,
  doc jsonb not null,
  saved_at timestamptz not null default now()
);
create index if not exists notebook_versions_page_idx on public.notebook_versions (page_id, saved_at);

-- ───────────── Who can do what: only the two authors of the story ─────────────
create or replace function public.in_story(p_story text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stories s where s.id = p_story and auth.uid() in (s.owner_id, s.coauthor_id));
$$;
revoke all on function public.in_story(text) from public, anon;
grant execute on function public.in_story(text) to authenticated;

alter table public.notebooks enable row level security;
alter table public.notebook_pages enable row level security;
alter table public.notebook_seen enable row level security;
alter table public.notebook_versions enable row level security;

drop policy if exists "authors read notebook" on public.notebooks;
create policy "authors read notebook" on public.notebooks for select using (public.in_story(story_id));

drop policy if exists "authors read pages" on public.notebook_pages;
create policy "authors read pages" on public.notebook_pages for select using (public.in_story(story_id));
drop policy if exists "authors add pages" on public.notebook_pages;
create policy "authors add pages" on public.notebook_pages for insert with check (
  public.in_story(story_id) and exists (select 1 from public.notebooks n where n.story_id = notebook_pages.story_id)
);
drop policy if exists "authors change pages" on public.notebook_pages;
create policy "authors change pages" on public.notebook_pages for update using (public.in_story(story_id)) with check (public.in_story(story_id));

drop policy if exists "own seen pages" on public.notebook_seen;
create policy "own seen pages" on public.notebook_seen for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id and exists (select 1 from public.notebook_pages p where p.id = page_id));

revoke all on public.notebooks, public.notebook_pages, public.notebook_seen, public.notebook_versions from anon, authenticated;
grant select on public.notebooks to authenticated;
grant select on public.notebook_pages to authenticated;
grant insert (id, story_id, name, pos, hue) on public.notebook_pages to authenticated;
grant update (name, doc, rev, added, pos, deleted_at) on public.notebook_pages to authenticated;
grant select, insert, update on public.notebook_seen to authenticated;
grant select, insert, update, delete on public.notebooks, public.notebook_pages, public.notebook_seen, public.notebook_versions to service_role;

-- 60 pages per story at most (deleted ones included), and a copy of the page before it changes.
create or replace function public.notebook_page_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if (select count(*) from public.notebook_pages p where p.story_id = new.story_id) >= 60 then raise exception 'too many pages'; end if;
    return new;
  end if;
  new.updated_at = now();
  if new.deleted_at is not null then new.deleted_at = coalesce(old.deleted_at, now()); end if;
  if new.doc is distinct from old.doc and not exists (
    select 1 from public.notebook_versions v where v.page_id = old.id and v.saved_at > now() - interval '10 minutes'
  ) then
    insert into public.notebook_versions (page_id, rev, name, doc) values (old.id, old.rev, old.name, old.doc);
  end if;
  return new;
end $$;
revoke all on function public.notebook_page_guard() from public, anon, authenticated;
drop trigger if exists notebook_pages_guard on public.notebook_pages;
create trigger notebook_pages_guard before insert or update on public.notebook_pages for each row execute function public.notebook_page_guard();

-- The switch in the story's settings. The first time opens the notebook for both authors, with one empty page;
-- after that, each author shows or hides it for themselves only.
create or replace function public.set_notebook(p_story text, p_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare fresh integer;
begin
  if auth.uid() is null or not public.in_story(p_story) then return false; end if;
  if p_on and not exists (select 1 from public.notebooks where story_id = p_story) then
    if not exists (select 1 from public.stories s where s.id = p_story and s.owner_id is not null and s.coauthor_id is not null) then return false; end if;
    insert into public.notebooks (story_id, opened_by) values (p_story, auth.uid()) on conflict do nothing;
    get diagnostics fresh = row_count;
    if fresh = 1 then insert into public.notebook_pages (story_id) values (p_story); return true; end if;
  end if;
  update public.notebooks set hidden = case when p_on then array_remove(hidden, auth.uid()) else array_append(array_remove(hidden, auth.uid()), auth.uid()) end
   where story_id = p_story;
  return found;
end $$;
revoke all on function public.set_notebook(text, boolean) from public, anon;
grant execute on function public.set_notebook(text, boolean) to authenticated;

-- The person's notebooks (or the one of a story), without the text of the pages: light enough to be asked for often.
create or replace function public.my_notebooks(p_story text default null) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'story_id', n.story_id, 'opened_by', n.opened_by, 'on', not (auth.uid() = any (n.hidden)),
    'pages', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'rev', p.rev, 'added', p.added, 'pos', p.pos, 'hue', p.hue, 'deleted_at', p.deleted_at, 'blank', p.doc = '[{"k":"p","r":[]}]'::jsonb, 'seen', s.rev) order by p.pos, p.created_at, p.id), '[]'::jsonb)
                from public.notebook_pages p left join public.notebook_seen s on s.page_id = p.id and s.user_id = auth.uid()
               where p.story_id = n.story_id and (p.deleted_at is null or p.deleted_at > now() - interval '30 days'))
  ) order by n.story_id), '[]'::jsonb)
  from public.notebooks n where p_story is null or n.story_id = p_story;
$$;
revoke all on function public.my_notebooks(text) from public, anon;
grant execute on function public.my_notebooks(text) to authenticated;

-- ───────────── Images: private storage, one folder per story ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('notebook', 'notebook', false, 1048576, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- 20 images per story at most.
create or replace function public.can_add_notebook_image(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.in_story(split_part(p_name, '/', 1))
     and exists (select 1 from public.notebooks n where n.story_id = split_part(p_name, '/', 1))
     and p_name ~ '^[A-Za-z0-9_-]+/[0-9a-f-]{36}[.]jpg$'
     and (select count(*) from storage.objects o where o.bucket_id = 'notebook' and split_part(o.name, '/', 1) = split_part(p_name, '/', 1)) < 20;
$$;
revoke all on function public.can_add_notebook_image(text) from public, anon;
grant execute on function public.can_add_notebook_image(text) to authenticated;

drop policy if exists "authors see notebook images" on storage.objects;
create policy "authors see notebook images" on storage.objects for select to authenticated
  using (bucket_id = 'notebook' and public.in_story(split_part(name, '/', 1)));
drop policy if exists "authors add notebook images" on storage.objects;
create policy "authors add notebook images" on storage.objects for insert to authenticated
  with check (bucket_id = 'notebook' and public.can_add_notebook_image(name));

-- ───────────── Cleaning (called every hour by the server, see sweepNotebooks in lib/server.ts) ─────────────
-- Deleted pages and earlier versions go after 30 days. Returns the images that are on no page any more
-- (or whose story is gone), for the server to delete.
create or replace function public.sweep_notebooks() returns setof text
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.notebook_pages where deleted_at < now() - interval '30 days';
  delete from public.notebook_versions where saved_at < now() - interval '30 days';
  return query
    select o.name from storage.objects o
     where o.bucket_id = 'notebook'
       and (not exists (select 1 from public.stories s where s.id = split_part(o.name, '/', 1))
            or (o.created_at < now() - interval '1 day'
                and not exists (select 1 from public.notebook_pages p where p.story_id = split_part(o.name, '/', 1) and position(o.name in p.doc::text) > 0)))
     limit 500;
end $$;
-- A deleted account no longer owns the images it added (they stay in the notebook, like the text).
create or replace function public.release_notebook_images(p_user uuid) returns void
language sql security definer set search_path = '' as $$
  update storage.objects set owner = null, owner_id = null where bucket_id = 'notebook' and owner_id = p_user::text;
$$;
revoke all on function public.sweep_notebooks(), public.release_notebook_images(uuid) from public, anon, authenticated;
grant execute on function public.sweep_notebooks(), public.release_notebook_images(uuid) to service_role;
