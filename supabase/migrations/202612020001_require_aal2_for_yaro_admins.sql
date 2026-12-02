-- Require AAL2 for every authenticated admin operation on BARBERIA business data.
-- Non-admin customers retain their existing access policies; anon public reads are unchanged.
DO $$
DECLARE
  tbl text;
  policy_name text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['barber_appointments','barber_services','barber_portfolio','barber_reviews']
  LOOP
    policy_name := 'YARO admins require aal2 - ' || tbl;
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', policy_name, tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING ((COALESCE(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') <> ''admin'') OR (auth.jwt() ->> ''aal'' = ''aal2'')) WITH CHECK ((COALESCE(auth.jwt() -> ''app_metadata'' ->> ''role'', '''') <> ''admin'') OR (auth.jwt() ->> ''aal'' = ''aal2''))',
      policy_name, tbl
    );
  END LOOP;
END $$;
