-- Taking the pen back once the other author's deadline has passed. Run once in Supabase → SQL Editor (safe to run again).
--
-- Stored in the story (see "The deadline has passed" in README.md):
--   penClaim = { by, at, until, for } : `by` asked for the pen while the late author had a draft; it is theirs at `until`.
--                                       Only counts for the turn whose deadline is `for`.
--   lateOk   = the late author, after those 48 hours: they can still commit until the other one starts writing.
-- Drafts stay private: these functions only ever answer yes or no, never the text.

-- True when this person has something written in their draft of this story. Not callable by the app.
create or replace function public.has_draft(p_story text, p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.drafts d
     where d.story_id = p_story and d.user_id = p_user
       and regexp_replace(d.html, '<[^>]*>|&nbsp;|[\s\u00a0]', '', 'g') <> ''
  );
$$;

-- The story once `p_key` ("me" = owner, "partner" = co-author) holds the pen, for a full turn starting at p_from.
create or replace function public.pen_to(d jsonb, p_key text, p_from bigint) returns jsonb
language sql immutable set search_path = '' as $$
  select (d - 'penClaim' - 'lateOk' - 'pause' - 'nextPeriod' - 'timeGivenAt') || jsonb_build_object(
    'turn', p_key,
    'period', coalesce((d ->> 'nextPeriod')::numeric, (d ->> 'period')::numeric, 7),
    'deadline', p_from + (coalesce((d ->> 'nextPeriod')::numeric, (d ->> 'period')::numeric, 7) * 86400000)::bigint,
    'status', 'active', 'leaves', 0, 'endProposal', null
  );
$$;

-- Among the caller's stories: those where the other author is late and has started a draft.
create or replace function public.late_drafts() returns setof text
language sql stable security definer set search_path = '' as $$
  select s.id from public.stories s
   where auth.uid() in (s.owner_id, s.coauthor_id)
     and s.data ->> 'status' in ('active', 'asleep')
     and (s.data ->> 'deadline')::numeric <= extract(epoch from now()) * 1000
     and (case when s.data ->> 'turn' = 'me' then s.owner_id else s.coauthor_id end) is distinct from auth.uid()
     and public.has_draft(s.id, case when s.data ->> 'turn' = 'me' then s.owner_id else s.coauthor_id end);
$$;

-- "Take the pen back". The late author has a draft: they get 48 hours to commit it. Otherwise the pen changes hands at once.
create or replace function public.take_pen(p_id text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.stories; d jsonb; k text; holder uuid; now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into s from public.stories where id = p_id for update;
  if not found or s.owner_id is null or s.coauthor_id is null or auth.uid() not in (s.owner_id, s.coauthor_id) then
    return jsonb_build_object('ok', false);
  end if;
  d := s.data;
  k := case when s.owner_id = auth.uid() then 'me' else 'partner' end;
  if d ->> 'status' not in ('active', 'asleep') or d ->> 'leftBy' is not null or d ->> 'turn' = k
     or coalesce((d #>> '{partner,invited}')::boolean, false)
     or coalesce((d ->> 'deadline')::numeric, now_ms + 1) > now_ms
     or (d #>> '{penClaim,for}' = d ->> 'deadline' and d #>> '{penClaim,by}' = k) then
    return jsonb_build_object('ok', false);
  end if;
  holder := case when k = 'me' then s.coauthor_id else s.owner_id end;
  if public.has_draft(p_id, holder) then
    d := d || jsonb_build_object('status', 'active', 'penClaim', jsonb_build_object('by', k, 'at', now_ms, 'until', now_ms + 172800000, 'for', d -> 'deadline'));
  else
    d := public.pen_to(d, k, now_ms) || jsonb_build_object('penTakenAt', now_ms);
  end if;
  update public.stories set data = d, version = version + 1 where id = p_id;
  return jsonb_build_object('ok', true, 'waiting', d ? 'penClaim');
end $$;

-- The 48 hours are over: the pen changes hands. Does nothing before that, so anyone may call it (the app, the hourly job).
create or replace function public.settle_pen(p_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare s public.stories; d jsonb; k text; late text; til bigint;
begin
  select * into s from public.stories where id = p_id for update;
  if not found then return false; end if;
  d := s.data; k := d #>> '{penClaim,by}'; late := d ->> 'turn'; til := (d #>> '{penClaim,until}')::numeric::bigint;
  if k is null or k = late or d #>> '{penClaim,for}' is distinct from d ->> 'deadline'
     or d ->> 'status' <> 'active' or d ->> 'leftBy' is not null or til > extract(epoch from now()) * 1000 then
    return false;
  end if;
  d := public.pen_to(d, k, til) || jsonb_build_object('penWonAt', til);
  -- The late author can still commit until the other one starts writing (a draft they already had counts).
  if not public.has_draft(p_id, case when k = 'me' then s.owner_id else s.coauthor_id end) then
    d := d || jsonb_build_object('lateOk', late);
  end if;
  update public.stories set data = d, version = version + 1 where id = p_id;
  return true;
end $$;

revoke all on function public.has_draft(text, uuid), public.pen_to(jsonb, text, bigint), public.late_drafts(), public.take_pen(text), public.settle_pen(text) from public, anon, authenticated;
grant execute on function public.has_draft(text, uuid), public.settle_pen(text) to service_role;
grant execute on function public.late_drafts(), public.take_pen(text), public.settle_pen(text) to authenticated;

-- Stories no longer fall asleep.
update public.stories set data = jsonb_set(data, '{status}', '"active"'), version = version + 1 where data ->> 'status' = 'asleep';
