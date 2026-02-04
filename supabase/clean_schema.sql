-- Clean Database Schema
-- Drops all tables first to ensure clean slate, then creates them

-- =============================================
-- DROP EXISTING TABLES (in reverse dependency order)
-- =============================================
DROP TABLE IF EXISTS family_children CASCADE;
DROP TABLE IF EXISTS family_units CASCADE;
DROP TABLE IF EXISTS persons CASCADE;
DROP TABLE IF EXISTS app_users CASCADE;
DROP TABLE IF EXISTS families CASCADE;

-- =============================================
-- CREATE TABLES
-- =============================================

-- 1. Create families table (without foreign key to persons initially)
CREATE TABLE families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description_ar TEXT,
  description_en TEXT,
  origin_city TEXT,
  origin_country TEXT,
  logo_url TEXT,
  root_person_id UUID, -- Will add FK constraint later
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX families_slug_idx ON families(slug);
CREATE INDEX families_root_person_idx ON families(root_person_id);

COMMENT ON TABLE families IS 'Core families table - each represents a family/tenant';

-- 2. Create app_users table
CREATE TABLE app_users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'user')),
  full_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX app_users_family_id_idx ON app_users(family_id);
CREATE INDEX app_users_role_idx ON app_users(role);

COMMENT ON TABLE app_users IS 'Profile table for authenticated users';

-- 3. Create persons table
CREATE TABLE persons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  birth_date DATE,
  death_date DATE,
  bio_ar TEXT,
  bio_en TEXT,
  occupation TEXT,
  phone TEXT,
  is_core_family BOOLEAN DEFAULT false,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX persons_family_id_idx ON persons(family_id);
CREATE INDEX persons_gender_idx ON persons(gender);
CREATE INDEX persons_is_core_family_idx ON persons(is_core_family);
CREATE INDEX persons_birth_date_idx ON persons(birth_date);
CREATE INDEX persons_full_name_gin_idx ON persons USING gin(to_tsvector('simple', full_name));

COMMENT ON TABLE persons IS 'Core table for all people in the family tree';

-- 4. Create family_units table
CREATE TABLE family_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  partner1_id UUID REFERENCES persons(id) ON DELETE SET NULL,
  partner2_id UUID REFERENCES persons(id) ON DELETE SET NULL,
  marriage_date DATE,
  divorce_date DATE,
  notes_ar TEXT,
  notes_en TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX family_units_family_id_idx ON family_units(family_id);
CREATE INDEX family_units_partner1_idx ON family_units(partner1_id);
CREATE INDEX family_units_partner2_idx ON family_units(partner2_id);

COMMENT ON TABLE family_units IS 'Represents a marriage/partnership between two persons';

-- 5. Create family_children table
CREATE TABLE family_children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  family_unit_id UUID REFERENCES family_units(id) ON DELETE CASCADE NOT NULL,
  child_id UUID REFERENCES persons(id) ON DELETE CASCADE NOT NULL,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('biological', 'adopted', 'step')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(family_unit_id, child_id)
);

CREATE INDEX family_children_family_id_idx ON family_children(family_id);
CREATE INDEX family_children_family_unit_idx ON family_children(family_unit_id);
CREATE INDEX family_children_child_idx ON family_children(child_id);

COMMENT ON TABLE family_children IS 'Links children to their parent family units';

-- =============================================
-- ADD DEFERRED FOREIGN KEY CONSTRAINT
-- =============================================
ALTER TABLE families ADD CONSTRAINT families_root_person_id_fkey 
  FOREIGN KEY (root_person_id) REFERENCES persons(id);

-- =============================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE persons ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_children ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES FOR FAMILIES
-- =============================================
CREATE POLICY "Allow public read access to families"
  ON families FOR SELECT
  USING (true);

CREATE POLICY "Allow authenticated users to insert families"
  ON families FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow family admins to update their family"
  ON families FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE app_users.id = auth.uid()
      AND app_users.family_id = families.id
      AND app_users.role IN ('super_admin', 'admin')
    )
  );

-- =============================================
-- RLS POLICIES FOR APP_USERS
-- =============================================
CREATE POLICY "Users can view their own profile"
  ON app_users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Admins can view all users in their family"
  ON app_users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM app_users au
      WHERE au.id = auth.uid()
      AND au.family_id = app_users.family_id
      AND au.role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Super admins can insert users"
  ON app_users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM app_users au
      WHERE au.id = auth.uid()
      AND au.role = 'super_admin'
    )
  );

CREATE POLICY "Users can update their own profile"
  ON app_users FOR UPDATE
  TO authenticated
  USING (id = auth.uid());

-- =============================================
-- RLS POLICIES FOR PERSONS
-- =============================================
CREATE POLICY "Allow public read access to persons"
  ON persons FOR SELECT
  USING (true);

CREATE POLICY "Allow family admins to insert persons"
  ON persons FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE app_users.id = auth.uid()
      AND app_users.family_id = persons.family_id
      AND app_users.role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Allow family admins to update persons"
  ON persons FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE app_users.id = auth.uid()
      AND app_users.family_id = persons.family_id
      AND app_users.role IN ('super_admin', 'admin')
    )
  );

CREATE POLICY "Allow family admins to delete persons"
  ON persons FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE app_users.id = auth.uid()
      AND app_users.family_id = persons.family_id
      AND app_users.role IN ('super_admin', 'admin')
    )
  );

-- =============================================
-- RLS POLICIES FOR FAMILY_UNITS
-- =============================================
CREATE POLICY "Allow public read access to family_units"
  ON family_units FOR SELECT
  USING (true);

CREATE POLICY "Allow family admins to manage family_units"
  ON family_units FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE app_users.id = auth.uid()
      AND app_users.family_id = family_units.family_id
      AND app_users.role IN ('super_admin', 'admin')
    )
  );

-- =============================================
-- RLS POLICIES FOR FAMILY_CHILDREN
-- =============================================
CREATE POLICY "Allow public read access to family_children"
  ON family_children FOR SELECT
  USING (true);

CREATE POLICY "Allow family admins to manage family_children"
  ON family_children FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM app_users
      WHERE app_users.id = auth.uid()
      AND app_users.family_id = family_children.family_id
      AND app_users.role IN ('super_admin', 'admin')
    )
  );

-- =============================================
-- SUCCESS MESSAGE
-- =============================================
-- If you see this, all tables and policies were created successfully!
