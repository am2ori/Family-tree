-- RPC Function to Fetch All Users (Bypasses PostgREST Cache)
-- This function runs with elevated permissions and returns user data as JSON

CREATE OR REPLACE FUNCTION get_all_users()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(u))
    FROM (
      SELECT 
        id,
        family_id,
        role,
        full_name,
        phone,
        email,
        created_at,
        updated_at
      FROM public.app_users
      ORDER BY created_at DESC
    ) u
  );
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_all_users TO authenticated;

-- Reload
NOTIFY pgrst, 'reload config';
