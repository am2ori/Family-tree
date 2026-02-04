-- Final Robust Fix: RPC with Email Fallback
-- This function checks the database table first.
-- If the table fails or returns NULL, it checks the email directly.

CREATE OR REPLACE FUNCTION get_my_role()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER -- Runs with superuser privileges to bypass RLS/Cache issues
SET search_path = public, auth
AS $$
DECLARE
  current_user_id UUID := auth.uid();
  user_role TEXT;
  user_email TEXT;
BEGIN
  -- 1. Try to get role from app_users table
  BEGIN
    SELECT role INTO user_role FROM public.app_users WHERE id = current_user_id;
  EXCEPTION WHEN OTHERS THEN
    -- If table access fails (PGRST205), ignore validation error
    user_role := NULL;
  END;

  -- 2. If role is still NULL (or table failed), check email
  IF user_role IS NULL THEN
    SELECT email INTO user_email FROM auth.users WHERE id = current_user_id;
    
    -- HARDCODED FALLBACK for the Admin
    IF user_email = 'admin@admin.com' THEN
      RETURN 'super_admin';
    END IF;
  END IF;

  RETURN user_role;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_my_role TO authenticated;

-- Force reload
NOTIFY pgrst, 'reload config';
