-- BARBERIA Web Push: user subscriptions, secure VAPID storage, appointment events and 24-hour reminders.
select vault.create_secret(
  encode(extensions.gen_random_bytes(48), 'hex'),
  'barberia_push_hook_secret',
  'Internal authentication token for BARBERIA database-to-edge push dispatch'
)
where not exists (
  select 1 from vault.decrypted_secrets where name = 'barberia_push_hook_secret'
);

create table if not exists public.barber_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  expiration_time timestamptz,
  language text not null default 'es' check (language in ('uk','ru','es','en')),
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.barber_push_subscriptions enable row level security;
revoke all on table public.barber_push_subscriptions from anon, public;
grant select, insert, update, delete on table public.barber_push_subscriptions to authenticated;

drop policy if exists "Users read own push subscriptions" on public.barber_push_subscriptions;
create policy "Users read own push subscriptions"
on public.barber_push_subscriptions for select to authenticated
using ((select auth.uid()) = user_id);
drop policy if exists "Users insert own push subscriptions" on public.barber_push_subscriptions;
create policy "Users insert own push subscriptions"
on public.barber_push_subscriptions for insert to authenticated
with check ((select auth.uid()) = user_id);
drop policy if exists "Users update own push subscriptions" on public.barber_push_subscriptions;
create policy "Users update own push subscriptions"
on public.barber_push_subscriptions for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own push subscriptions" on public.barber_push_subscriptions;
create policy "Users delete own push subscriptions"
on public.barber_push_subscriptions for delete to authenticated
using ((select auth.uid()) = user_id);
create index if not exists barber_push_subscriptions_user_id_idx
on public.barber_push_subscriptions(user_id);

create table if not exists public.barber_push_config (
  id boolean primary key default true check (id = true),
  public_key text not null,
  created_at timestamptz not null default now()
);
alter table public.barber_push_config enable row level security;
revoke all on table public.barber_push_config from anon, authenticated, public;

create table if not exists public.barber_push_reminder_deliveries (
  appointment_id uuid not null references public.barber_appointments(id) on delete cascade,
  reminder_type text not null check (reminder_type = '24h'),
  created_at timestamptz not null default now(),
  primary key (appointment_id, reminder_type)
);
alter table public.barber_push_reminder_deliveries enable row level security;
revoke all on table public.barber_push_reminder_deliveries from anon, authenticated, public;

create or replace function public.store_barberia_vapid_keys(p_public_key text, p_private_key text)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public, vault
as $$
declare existing_key text;
begin
  if p_public_key is null or p_private_key is null or length(p_public_key) < 80 or length(p_private_key) < 40 then
    raise exception 'Invalid VAPID key material';
  end if;
  perform pg_advisory_xact_lock(20261203, 77123);
  select public_key into existing_key from public.barber_push_config where id = true;
  if existing_key is not null then
    return existing_key;
  end if;
  perform vault.create_secret(p_private_key, 'barberia_push_vapid_private_key', 'Private VAPID key for BARBERIA Web Push');
  insert into public.barber_push_config(id, public_key) values (true, p_public_key);
  return p_public_key;
end;
$$;
revoke all on function public.store_barberia_vapid_keys(text, text) from public, anon, authenticated;
grant execute on function public.store_barberia_vapid_keys(text, text) to service_role;

create or replace function public.get_barberia_push_secrets()
returns table (hook_secret text, vapid_private_key text, vapid_public_key text)
language sql
security definer
set search_path = pg_catalog, public, vault
as $$
  select
    max(s.decrypted_secret) filter (where s.name = 'barberia_push_hook_secret'),
    max(s.decrypted_secret) filter (where s.name = 'barberia_push_vapid_private_key'),
    (select c.public_key from public.barber_push_config c where c.id = true)
  from vault.decrypted_secrets s
  where s.name in ('barberia_push_hook_secret', 'barberia_push_vapid_private_key');
$$;
revoke all on function public.get_barberia_push_secrets() from public, anon, authenticated;
grant execute on function public.get_barberia_push_secrets() to service_role;

create or replace function public.claim_barberia_push_reminders()
returns table (appointment_id uuid, user_id uuid, client_name text, service_id text, starts_at timestamptz)
language sql
security definer
set search_path = pg_catalog, public
as $$
  with due as (
    select a.id, a.user_id, a.client_name, a.service_id, a.starts_at
    from public.barber_appointments a
    where a.status = 'confirmed'
      and a.user_id is not null
      and a.starts_at > now() + interval '23 hours 59 minutes'
      and a.starts_at <= now() + interval '24 hours 1 minute'
  ),
  claimed as (
    insert into public.barber_push_reminder_deliveries (appointment_id, reminder_type)
    select due.id, '24h' from due
    on conflict (appointment_id, reminder_type) do nothing
    returning barber_push_reminder_deliveries.appointment_id
  )
  select due.id, due.user_id, due.client_name, due.service_id, due.starts_at
  from claimed join due on due.id = claimed.appointment_id;
$$;
revoke all on function public.claim_barberia_push_reminders() from public, anon, authenticated;
grant execute on function public.claim_barberia_push_reminders() to service_role;

create or replace function public.dispatch_barberia_push_event()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, vault, net
as $$
declare event_kind text; hook_secret text;
begin
  if new.user_id is null then return new; end if;
  if tg_op = 'INSERT' then
    event_kind := 'confirmed';
  elsif new.status = 'cancelled' and old.status is distinct from 'cancelled' then
    event_kind := 'cancelled';
  elsif new.starts_at is distinct from old.starts_at and new.status <> 'cancelled' then
    event_kind := 'rescheduled';
  elsif new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    event_kind := 'confirmed';
  else
    return new;
  end if;
  select decrypted_secret into hook_secret
  from vault.decrypted_secrets
  where name = 'barberia_push_hook_secret'
  limit 1;
  if hook_secret is null then
    raise warning 'BARBERIA push hook secret is not configured';
    return new;
  end if;
  perform net.http_post(
    url := 'https://kpnfskpdjgnahkekkkna.supabase.co/functions/v1/barberia-push',
    headers := jsonb_build_object('Content-Type','application/json','x-barberia-push-secret',hook_secret),
    body := jsonb_build_object(
      'kind', event_kind,
      'appointment_id', new.id,
      'user_id', new.user_id,
      'client_name', new.client_name,
      'service_id', new.service_id,
      'starts_at', new.starts_at,
      'ends_at', new.ends_at
    ),
    timeout_milliseconds := 10000
  );
  return new;
end;
$$;
revoke all on function public.dispatch_barberia_push_event() from public, anon, authenticated;

drop trigger if exists barberia_push_appointment_events on public.barber_appointments;
create trigger barberia_push_appointment_events
after insert or update of starts_at, status on public.barber_appointments
for each row execute function public.dispatch_barberia_push_event();

do $$
declare job_id bigint;
begin
  for job_id in select jobid from cron.job where jobname = 'barberia-push-reminders'
  loop perform cron.unschedule(job_id); end loop;
  perform cron.schedule(
    'barberia-push-reminders',
    '* * * * *',
    $job$
      select net.http_post(
        url := 'https://kpnfskpdjgnahkekkkna.supabase.co/functions/v1/barberia-push',
        headers := jsonb_build_object(
          'Content-Type','application/json',
          'x-barberia-push-secret',
          (select decrypted_secret from vault.decrypted_secrets where name = 'barberia_push_hook_secret' limit 1)
        ),
        body := '{"kind":"reminders"}'::jsonb,
        timeout_milliseconds := 10000
      );
    $job$
  );
end;
$$;
