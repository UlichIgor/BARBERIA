create or replace function public.claim_my_appointments()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed_count integer;
  verified_phone text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  verified_phone := auth.jwt() ->> 'phone';
  if verified_phone is null or verified_phone = '' then
    raise exception 'Verified phone number required';
  end if;

  update public.barber_appointments
  set user_id = auth.uid()
  where user_id is null
    and regexp_replace(client_phone, '[^0-9]', '', 'g')
        = regexp_replace(verified_phone, '[^0-9]', '', 'g');

  get diagnostics claimed_count = row_count;
  return claimed_count;
end;
$$;

revoke all on function public.claim_my_appointments() from public, anon;
grant execute on function public.claim_my_appointments() to authenticated;
