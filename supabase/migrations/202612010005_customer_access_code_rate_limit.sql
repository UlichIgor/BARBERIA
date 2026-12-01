-- Registration throttling for phone + personal access-code accounts.
create table if not exists public.barber_customer_registration_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null default now(),
  attempts integer not null default 0
);

alter table public.barber_customer_registration_limits enable row level security;
revoke all on table public.barber_customer_registration_limits from anon, authenticated;
grant all on table public.barber_customer_registration_limits to service_role;

drop policy if exists "No direct client access" on public.barber_customer_registration_limits;
create policy "No direct client access"
on public.barber_customer_registration_limits
for all to anon, authenticated
using (false)
with check (false);

create or replace function public.consume_barber_customer_registration_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempts integer;
begin
  if (select auth.jwt()->>'role') is distinct from 'service_role' then
    raise exception 'not_allowed';
  end if;

  insert into public.barber_customer_registration_limits(ip_hash, window_started_at, attempts)
  values (p_ip_hash, now(), 1)
  on conflict (ip_hash) do update
    set window_started_at = case
          when public.barber_customer_registration_limits.window_started_at < now() - interval '1 hour' then now()
          else public.barber_customer_registration_limits.window_started_at
        end,
        attempts = case
          when public.barber_customer_registration_limits.window_started_at < now() - interval '1 hour' then 1
          else public.barber_customer_registration_limits.attempts + 1
        end
  returning attempts into v_attempts;

  return v_attempts <= 5;
end;
$$;

revoke all on function public.consume_barber_customer_registration_limit(text) from public, anon, authenticated;
grant execute on function public.consume_barber_customer_registration_limit(text) to service_role;
