-- Names, profiles and photos. Run once in the Supabase SQL Editor. Safe to run again.

alter table public.profiles add column if not exists avatar_url text;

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

-- Managers see each performer's name and photo next to their answer.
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

revoke all on function public.manager_bookings() from public, anon;
grant execute on function public.manager_bookings() to authenticated;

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
