-- Reset a previously claimed 24-hour reminder when an appointment is cancelled, rescheduled or confirmed again.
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
    delete from public.barber_push_reminder_deliveries where appointment_id = new.id;
  elsif new.starts_at is distinct from old.starts_at and new.status <> 'cancelled' then
    event_kind := 'rescheduled';
    delete from public.barber_push_reminder_deliveries where appointment_id = new.id;
  elsif new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    event_kind := 'confirmed';
    delete from public.barber_push_reminder_deliveries where appointment_id = new.id;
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
