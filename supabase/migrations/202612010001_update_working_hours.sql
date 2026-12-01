-- BARBERIA: working hours update (Europe/Kyiv)
-- Monday-Friday 10:00-19:00, Saturday 10:00-15:00, Sunday closed.
alter table public.barber_appointments
  drop constraint if exists barber_appointments_business_hours_check;

alter table public.barber_appointments
  drop constraint if exists barber_appointments_check1;

alter table public.barber_appointments
  add constraint barber_appointments_business_hours_check check (
    extract(isodow from starts_at at time zone 'Europe/Kyiv') between 1 and 6
    and (starts_at at time zone 'Europe/Kyiv')::time >= time '10:00'
    and (ends_at at time zone 'Europe/Kyiv')::date = (starts_at at time zone 'Europe/Kyiv')::date
    and (ends_at at time zone 'Europe/Kyiv')::time <= case
      when extract(isodow from starts_at at time zone 'Europe/Kyiv') = 6 then time '15:00'
      else time '19:00'
    end
    and extract(minute from starts_at at time zone 'Europe/Kyiv') in (0,30)
    and extract(second from starts_at at time zone 'Europe/Kyiv') = 0
  ) not valid;
