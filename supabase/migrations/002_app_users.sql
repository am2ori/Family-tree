-- Create app_users table
-- Profile table for authenticated dashboard users
CREATE TABLE app_users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'user')),
  full_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX app_users_family_id_idx ON app_users(family_id);
CREATE INDEX app_users_role_idx ON app_users(role);

-- Comments for documentation
COMMENT ON TABLE app_users IS 'Profile table for authenticated users - extends auth.users with family-specific roles';
COMMENT ON COLUMN app_users.id IS 'References auth.users.id - the authentication record';
COMMENT ON COLUMN app_users.family_id IS 'Links user to a specific family/tenant';
COMMENT ON COLUMN app_users.role IS 'User role: super_admin (full access), admin (family management), user (future use)';
COMMENT ON COLUMN app_users.full_name IS 'Display name of the user';