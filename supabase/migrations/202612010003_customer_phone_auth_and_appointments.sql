alter table public.barber_appointments
  add column if not exists user_id uuid references auth.users(id) on delete set null;

drop policy if exists "Visitors can book available appointments" on public.barber_appointments;
drop policy if exists "Verified customers can create their own appointments" on public.barber_appointments;
drop policy if exists "Customers can read their own appointments" on public.barber_appointments;

create policy "Verified customers can create their own appointments"
on public.barber_appointments
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'confirmed'
  and client_phone = ((select auth.jwt()) ->> 'phone')
);

create policy "Customers can read their own appointments"
on public.barber_appointments
for select
to authenticated
using (user_id = (select auth.uid()));
