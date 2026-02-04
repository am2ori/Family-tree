-- Debug and Diagnostic Script for PGRST205
-- Use this to diagnose schema cache issues

-- Step 1: Check Table Existence in System Catalogs
SELECT 'Table in pg_class' as check_name, 
       COUNT(*) > 0 as exists
FROM pg_class 
WHERE relname = 'app_users' AND relkind = 'r';

SELECT 'Table in information_schema' as check_name,
       COUNT(*) > 0 as exists
FROM information_schema.tables 
WHERE table_name = 'app_users' AND table_schema = 'public';

-- Step 2: Check Column Information
SELECT 'Columns in app_users' as check_name,
       COUNT(*) as column_count,
       string_agg(column_name, ', ') as columns
FROM information_schema.columns 
WHERE table_name = 'app_users' AND table_schema = 'public';

-- Step 3: Check Permissions
SELECT 'Permissions for authenticated' as check_name,
       privilege_type,
       COUNT(*) as count
FROM information_schema.table_privileges 
WHERE table_name = 'app_users' AND grantee = 'authenticated'
GROUP BY privilege_type;

-- Step 4: Check RLS Status
SELECT 'RLS Status' as check_name,
       rowsecurity as is_enabled
FROM pg_tables 
WHERE tablename = 'app_users';

-- Step 5: Check RLS Policies
SELECT 'RLS Policies' as check_name,
       COUNT(*) as policy_count,
       string_agg(polname, ', ') as policies
FROM pg_policies 
WHERE tablename = 'app_users';

-- Step 6: Test Direct Query (should work)
SELECT 'Direct Query Test' as check_name,
       COUNT(*) as user_count
FROM app_users;

-- Step 7: Check PostgREST Configuration (if accessible)
-- This might not work depending on permissions
SELECT 'PostgREST Schema Cache' as check_name,
       'Manual check needed' as status;

-- Step 8: Check for Recent DDL Activity
SELECT 'Recent DDL Activity' as check_name,
       COUNT(*) as recent_changes
FROM pg_stat_progress_cluster 
WHERE relname = 'app_users';

-- Step 9: Verify Foreign Key Constraints
SELECT 'Foreign Key Constraints' as check_name,
       conname,
       contype,
       pg_get_constraintdef(oid) as definition
FROM pg_constraint 
WHERE conrelid = 'app_users'::regclass;

-- Step 10: Check Index Status
SELECT 'Indexes on app_users' as check_name,
       indexname,
       indexdef
FROM pg_indexes 
WHERE tablename = 'app_users' AND schemaname = 'public';

-- Step 11: Test API Access Simulation
-- This simulates what PostgREST does when accessing the table
DO $$
DECLARE
    v_count integer;
BEGIN
    EXECUTE 'SELECT COUNT(*) FROM app_users' INTO v_count;
    RAISE NOTICE 'Direct SQL access successful: % users found', v_count;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Direct SQL access failed: %', SQLERRM;
END $$;

-- Step 12: Schema Health Check
SELECT 
    'Schema Health' as check_type,
    nspname as schema_name,
    nspowner::regrole as owner,
    pg_size_pretty(pg_total_relation_size(oid)) as total_size
FROM pg_namespace 
WHERE nspname = 'public';

-- Usage Instructions:
-- 1. Run this script to get a comprehensive diagnosis
-- 2. Look for any checks that return false or unexpected values
-- 3. Use the specific alternative fixes based on what the diagnosis reveals
-- 4. Pay special attention to permissions and RLS status