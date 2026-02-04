-- CREATE FINAL WORKING TABLE - Replace the problematic one completely
-- This creates a clean replacement that will work

-- Step 1: Drop the problematic table completely
DROP TABLE IF EXISTS app_users CASCADE;

-- Step 2: Recreate app_users with the working structure  
CREATE TABLE app_users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'user')),
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 3: Copy all data from v2 table
INSERT INTO app_users (id, family_id, role, full_name, phone, email, created_at, updated_at)
SELECT id, family_id, role, full_name, phone, email, created_at, updated_at
FROM app_users_v2;

-- Step 4: Create indexes
CREATE INDEX app_users_family_id_idx ON app_users(family_id);
CREATE INDEX app_users_role_idx ON app_users(role);

-- Step 5: Enable RLS
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;

-- Step 6: Recreate all RLS policies
DROP POLICY IF EXISTS "No anonymous access to app_users" ON app_users;
CREATE POLICY "No anonymous access to app_users" ON app_users
  FOR ALL USING (false);

DROP POLICY IF EXISTS "Users can view own profile" ON app_users;
CREATE POLICY "Users can view own profile" ON app_users
  FOR SELECT USING (id = auth.uid());

DROP POLICY IF EXISTS "Super admins can view all users" ON app_users;
CREATE POLICY "Super admins can view all users" ON app_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

DROP POLICY IF EXISTS "Super admins can manage all users" ON app_users;
CREATE POLICY "Super admins can manage all users" ON app_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Step 7: Grant permissions
GRANT ALL ON TABLE app_users TO authenticated;
GRANT ALL ON TABLE app_users TO service_role;

-- Step 8: Force multiple schema reloads
COMMENT ON TABLE app_users IS 'Fresh recreation - should fix cache issues';
NOTIFY pgrst, 'reload config';
NOTIFY pgrst, 'reload schema';
NOTIFY pgrst, 'reload';

-- Step 9: Verify data
SELECT 'app_users recreation successful' as status, COUNT(*) as count FROM app_users;