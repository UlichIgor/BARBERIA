-- pg_net is required by the BARBERIA appointment trigger and the pg_cron reminder worker.
create extension if not exists pg_net with schema extensions;
