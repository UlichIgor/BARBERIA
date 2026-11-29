-- Run in the BARBERIA Supabase SQL Editor only after Panslavko7@gmail.com has been invited/created.
-- Grants trusted admin role in app_metadata (not user-editable user_metadata).
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin'),
    updated_at = now()
where lower(email) = lower('Panslavko7@gmail.com');
-- Verify:
select email, raw_app_meta_data->>'role' as role
from auth.users
where lower(email) = lower('Panslavko7@gmail.com');
