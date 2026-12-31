-- "Mimi is writing…" in My stories. Run once in Supabase → SQL Editor (safe to run again).
-- Drafts stay private: writing_now() only gives the ids of stories, never the text.

-- When a draft last changed, on the server's clock. Emptied (or committed) drafts don't count.
alter table public.drafts add column if not exists typed_at timestamptz;

create or replace function public.draft_typed() returns trigger
language plpgsql set search_path = '' as $$
begin
  if regexp_replace(coalesce(new.html, ''), '<[^>]*>|&nbsp;|[\s\u00a0]', '', 'g') = '' then new.typed_at := null;
  elsif tg_op = 'INSERT' or new.html is distinct from old.html then new.typed_at := now();
  else new.typed_at := old.typed_at;
  end if;
  return new;
end $$;
drop trigger if exists draft_typed on public.drafts;
create trigger draft_typed before insert or update on public.drafts for each row execute function public.draft_typed();

-- Among the caller's stories: those where the other author holds the pen and typed something in the last 45 seconds.
create or replace function public.writing_now() returns setof text
language sql stable security definer set search_path = '' as $$
  select s.id from public.stories s
    join public.drafts d on d.story_id = s.id
     and d.user_id = case when s.data ->> 'turn' = 'me' then s.owner_id else s.coauthor_id end
   where auth.uid() in (s.owner_id, s.coauthor_id)
     and d.user_id <> auth.uid()
     and s.data ->> 'status' = 'active' and s.data ->> 'leftBy' is null
     and d.typed_at > now() - interval '45 seconds';
$$;
revoke all on function public.writing_now() from public, anon;
grant execute on function public.writing_now() to authenticated;
