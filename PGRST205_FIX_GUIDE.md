# PGRST205 Schema Cache Fix - Execution Guide

## Problem Analysis
The PGRST205 error indicates PostgREST's schema cache is not recognizing the `app_users` table, despite it existing in PostgreSQL.

## Solution Files Created

1. **comprehensive_cache_fix.sql** - Primary fix script
2. **alternative_cache_fixes.sql** - Backup methods if primary fails
3. **diagnostic_script.sql** - Diagnostic tool to identify specific issues

## Execution Plan

### Step 1: Run Diagnostics First
```sql
-- Run in Supabase SQL Editor
-- File: diagnostic_script.sql
```

### Step 2: Apply Primary Fix
```sql
-- Run in Supabase SQL Editor  
-- File: comprehensive_cache_fix.sql
```

### Step 3: Verify Fix
```sql
-- Test the table access
SELECT * FROM test_app_users_access();

-- Verify admin user exists
SELECT * FROM app_users WHERE email = 'admin@admin.com';
```

### Step 4: If Primary Fix Fails
```sql
-- Run alternative methods
-- File: alternative_cache_fixes.sql
```

## Key Fix Strategies

1. **Multiple DDL Triggers**: Forces schema cache invalidation through comment recreation
2. **Permission Reset**: Removes and re-grants all table permissions
3. **Multiple Reload Signals**: Sends various PostgREST reload commands
4. **Column Verification**: Safely adds missing columns with comments
5. **Admin User Setup**: Ensures admin user profile exists

## Expected Results

After successful execution:
- PGRST205 error should be resolved
- `app_users` table accessible via API
- Admin authentication should work
- Role-based access control functional

## Post-Fix Testing

1. Test authentication flow in the application
2. Verify admin dashboard access
3. Check role-based permissions
4. Monitor for any remaining cache issues

## Troubleshooting

If issues persist:
1. Check Supabase logs for PostgREST errors
2. Verify environment variables are correct
3. Consider restarting the Supabase project
4. Contact Supabase support for persistent cache issues