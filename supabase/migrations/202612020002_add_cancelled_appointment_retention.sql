-- Track when an appointment is cancelled so it can leave the admin archive after 3 days.
alter table public.barber_appointments
  add column if not exists cancelled_at timestamptz;

-- Existing cancelled rows use their creation timestamp as a conservative fallback.
update public.barber_appointments
set cancelled_at = created_at
where status = 'cancelled' and cancelled_at is null;

create index if not exists barber_appointments_cancelled_at_idx
  on public.barber_appointments (cancelled_at)
  where status = 'cancelled';
