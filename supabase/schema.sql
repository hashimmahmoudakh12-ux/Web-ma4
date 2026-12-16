-- Al Maqam Al Mahmoud — booking system schema
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run again: it creates what is missing and replaces functions/policies.

create extension if not exists pgcrypto;

-- ── Profiles (team members only) ─────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role text check (role in ('management', 'performer')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar_url text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Bookings ─────────────────────────────────────────────────
create sequence if not exists public.booking_ref_seq start 1001;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null default ('AMM-' || lpad(nextval('public.booking_ref_seq')::text, 4, '0')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  event_type text not null,
  event_date date not null,
  start_time text,
  guests text,
  venue text,
  client_name text not null,
  client_email text not null,
  client_phone text,
  notes text,
  status text not null default 'new' check (status in ('new', 'confirmed', 'completed', 'declined')),
  internal_note text
);

create index if not exists bookings_event_date_idx on public.bookings (event_date);
create index if not exists bookings_status_idx on public.bookings (status);

-- ── Performer answers ────────────────────────────────────────
create table if not exists public.booking_responses (
  booking_id uuid not null references public.bookings (id) on delete cascade,
  performer_id uuid not null references public.profiles (id) on delete cascade,
  answer text not null check (answer in ('available', 'unavailable')),
  updated_at timestamptz not null default now(),
  primary key (booking_id, performer_id)
);

-- ── Role helpers ─────────────────────────────────────────────
create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'management' and status = 'approved'
  );
$$;

create or replace function public.is_approved()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved' and role is not null
  );
$$;

-- ── Row level security ───────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_responses enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists "profiles: managers read all" on public.profiles;
create policy "profiles: managers read all" on public.profiles
  for select to authenticated using (public.is_manager());

drop policy if exists "profiles: managers update all" on public.profiles;
create policy "profiles: managers update all" on public.profiles
  for update to authenticated using (public.is_manager()) with check (public.is_manager());

drop policy if exists "bookings: managers read" on public.bookings;
create policy "bookings: managers read" on public.bookings
  for select to authenticated using (public.is_manager());

drop policy if exists "bookings: managers update" on public.bookings;
create policy "bookings: managers update" on public.bookings
  for update to authenticated using (public.is_manager()) with check (public.is_manager());

drop policy if exists "responses: managers read" on public.booking_responses;
create policy "responses: managers read" on public.booking_responses
  for select to authenticated using (public.is_manager());

drop policy if exists "responses: performers read own" on public.booking_responses;
create policy "responses: performers read own" on public.booking_responses
  for select to authenticated using (performer_id = auth.uid());

-- No insert/delete policies: bookings are created only by the server (service role).

-- ── RPCs ─────────────────────────────────────────────────────

-- New team member picks a role; only while still pending approval.
create or replace function public.request_role(requested text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if requested not in ('management', 'performer') then
    raise exception 'Invalid role';
  end if;
  update public.profiles
     set role = requested
   where id = auth.uid() and status = 'pending';
  if not found then
    raise exception 'Your role can only be chosen while waiting for approval';
  end if;
end;
$$;

-- Upcoming events for performers: no client contact details.
create or replace function public.performer_events()
returns table (
  id uuid,
  ref text,
  event_type text,
  event_date date,
  start_time text,
  venue text,
  status text,
  my_answer text
)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.is_approved() then
    raise exception 'Not approved';
  end if;
  return query
    select b.id, b.ref, b.event_type, b.event_date, b.start_time, b.venue, b.status, r.answer
      from public.bookings b
      left join public.booking_responses r
        on r.booking_id = b.id and r.performer_id = auth.uid()
     where b.status in ('new', 'confirmed')
       and b.event_date >= current_date
     order by b.event_date, b.start_time;
end;
$$;

-- Performer says whether they can make an event.
create or replace function public.respond(p_booking uuid, p_answer text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.profiles
     where id = auth.uid() and status = 'approved' and role = 'performer'
  ) then
    raise exception 'Only approved performers can respond';
  end if;
  if p_answer not in ('available', 'unavailable') then
    raise exception 'Invalid answer';
  end if;
  if not exists (select 1 from public.bookings where id = p_booking) then
    raise exception 'Booking not found';
  end if;
  insert into public.booking_responses (booking_id, performer_id, answer, updated_at)
  values (p_booking, auth.uid(), p_answer, now())
  on conflict (booking_id, performer_id)
  do update set answer = excluded.answer, updated_at = now();
end;
$$;

-- Everything managers see: bookings plus each performer's answer.
create or replace function public.manager_bookings()
returns table (
  id uuid,
  ref text,
  created_at timestamptz,
  updated_at timestamptz,
  event_type text,
  event_date date,
  start_time text,
  guests text,
  venue text,
  client_name text,
  client_email text,
  client_phone text,
  notes text,
  status text,
  internal_note text,
  responses jsonb
)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.is_manager() then
    raise exception 'Managers only';
  end if;
  return query
    select b.id, b.ref, b.created_at, b.updated_at, b.event_type, b.event_date, b.start_time,
           b.guests, b.venue, b.client_name, b.client_email, b.client_phone, b.notes,
           b.status, b.internal_note,
           coalesce(
             (select jsonb_agg(jsonb_build_object(
                       'performer_id', p.id,
                       'name', coalesce(nullif(trim(p.full_name), ''), split_part(p.email, '@', 1)),
                       'avatar_url', p.avatar_url,
                       'answer', r.answer
                     ) order by coalesce(nullif(trim(p.full_name), ''), p.email))
                from public.profiles p
                left join public.booking_responses r
                  on r.performer_id = p.id and r.booking_id = b.id
               where p.role = 'performer' and p.status = 'approved'),
             '[]'::jsonb
           ) as responses
      from public.bookings b
     order by b.created_at desc;
end;
$$;

revoke all on function public.request_role(text) from public, anon;
revoke all on function public.performer_events() from public, anon;
revoke all on function public.respond(uuid, text) from public, anon;
revoke all on function public.manager_bookings() from public, anon;
grant execute on function public.request_role(text) to authenticated;
grant execute on function public.performer_events() to authenticated;
grant execute on function public.respond(uuid, text) to authenticated;
grant execute on function public.manager_bookings() to authenticated;
grant execute on function public.is_manager() to authenticated;
grant execute on function public.is_approved() to authenticated;

-- Table permissions (RLS above still limits which rows are visible)
grant usage on schema public to anon, authenticated, service_role;
grant select, update on public.profiles to authenticated;
grant select, update on public.bookings to authenticated;
grant select on public.booking_responses to authenticated;
grant all on public.profiles, public.bookings, public.booking_responses to service_role;
grant usage, select on sequence public.booking_ref_seq to service_role;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant usage, select on sequence public.booking_ref_seq to service_role';
  end if;
end;
$$;

-- ── Names and photos ────────────────────────────────────────
-- First sign-in: name + role in one step. Role only changes while pending.
create or replace function public.complete_onboarding(p_name text, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(coalesce(p_name, ''));
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if length(v_name) < 1 or length(v_name) > 80 then
    raise exception 'Please enter your name (up to 80 characters)';
  end if;
  if p_role not in ('management', 'performer') then
    raise exception 'Invalid role';
  end if;
  update public.profiles
     set full_name = v_name,
         role = case when status = 'pending' then p_role else role end
   where id = auth.uid();
  if not found then
    raise exception 'Profile not found';
  end if;
end;
$$;

-- Anyone signed in can change their own name and photo, never their role or status.
create or replace function public.update_my_profile(p_name text, p_avatar_url text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(coalesce(p_name, ''));
  v_avatar text := nullif(trim(coalesce(p_avatar_url, '')), '');
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  if length(v_name) < 1 or length(v_name) > 80 then
    raise exception 'Please enter your name (up to 80 characters)';
  end if;
  if v_avatar is not null and (
       v_avatar not like 'https://%'
       or position(('/storage/v1/object/public/avatars/' || auth.uid()::text || '/') in v_avatar) = 0
     ) then
    raise exception 'Invalid photo address';
  end if;
  update public.profiles
     set full_name = v_name, avatar_url = v_avatar
   where id = auth.uid();
  if not found then
    raise exception 'Profile not found';
  end if;
end;
$$;

revoke all on function public.complete_onboarding(text, text) from public, anon;
revoke all on function public.update_my_profile(text, text) from public, anon;
grant execute on function public.complete_onboarding(text, text) to authenticated;
grant execute on function public.update_my_profile(text, text) to authenticated;

-- Photo storage: public to view, each person can only write inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars: upload own" on storage.objects;
create policy "avatars: upload own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: update own" on storage.objects;
create policy "avatars: update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: delete own" on storage.objects;
create policy "avatars: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Upsert/remove need to see your own files; public URLs work without this.
drop policy if exists "avatars: read own" on storage.objects;
create policy "avatars: read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ── First manager ────────────────────────────────────────────
-- 1. Sign in once at https://YOUR-SITE/team/ and choose "Management".
-- 2. Then run this (with your sign-in email) to approve yourself.
--    Everyone after you is approved from the dashboard.
--
-- update public.profiles set role = 'management', status = 'approved' where email = 'YOUR EMAIL';

-- Internal helpers: not callable by signed-out visitors; the sign-up trigger is never callable directly.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_manager() from public, anon;
revoke execute on function public.is_approved() from public, anon;
grant execute on function public.is_manager() to authenticated;
grant execute on function public.is_approved() to authenticated;
