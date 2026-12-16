-- Run once in the Supabase SQL Editor. Safe to run again.
-- Gives the app permission to use the tables; row-level security still decides which rows each person sees.
grant usage on schema public to anon, authenticated, service_role;
grant select, update on public.profiles to authenticated;
grant select, update on public.bookings to authenticated;
grant select on public.booking_responses to authenticated;
grant all on public.profiles, public.bookings, public.booking_responses to service_role;
grant usage, select on sequence public.booking_ref_seq to service_role;
