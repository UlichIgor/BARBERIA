-- Public booking is automatically confirmed when inserted into an available slot.
-- The exclusion constraint still prevents overlapping active appointments atomically.
drop policy if exists "Visitors can request appointments" on public.barber_appointments;
create policy "Visitors can book available appointments"
  on public.barber_appointments
  for insert to anon, authenticated
  with check (status = 'confirmed');
