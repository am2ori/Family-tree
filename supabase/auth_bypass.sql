-- Auth Bypass: Secure RPC Function for Role Checking
-- This bypasses the direct table access issue by using a SECURITY DEFINER function

CREATE OR REPLACE FUNCTION get_my_role()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER -- Runs with privileges of the creator (postgres/admin)
SET search_path = public
AS $$
DECLARE
  v_role text;
BEGIN
  -- Direct SQL query bypasses PostgREST table cache issues
  SELECT role INTO v_role
  FROM public.app_users
  WHERE id = auth.uid();
  
  RETURN v_role;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_my_role TO authenticated;

-- Notify to load the new function
NOTIFY pgrst, 'reload config';