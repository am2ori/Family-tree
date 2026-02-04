-- FINAL FIX - Create the missing RPC function and ensure table works
-- This will solve the current error completely

-- Step 1: Create the RPC function that the code is looking for
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
DECLARE
    current_user_id UUID := auth.uid();
    user_role TEXT;
BEGIN
    -- Get user role from app_users table
    SELECT role INTO user_role 
    FROM app_users 
    WHERE id = current_user_id;
    
    -- If no role found, check if it's the admin email
    IF user_role IS NULL THEN
        DECLARE
            user_email TEXT;
        BEGIN
            SELECT email INTO user_email FROM auth.users WHERE id = current_user_id;
            IF user_email = 'admin@admin.com' THEN
                RETURN 'super_admin';
            END IF;
        END;
    END IF;
    
    RETURN user_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Grant execute permission
GRANT EXECUTE ON FUNCTION get_my_role TO authenticated;

-- Step 3: Force schema cache reload multiple ways
NOTIFY pgrst, 'reload config';
NOTIFY pgrst, 'reload schema';

-- Step 4: Test the function
SELECT get_my_role() as current_user_role;