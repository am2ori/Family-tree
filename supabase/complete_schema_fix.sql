-- Create families table if not exists
CREATE TABLE IF NOT EXISTS families (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    logo_url TEXT,
    created_by UUID REFERENCES auth.users(id),
    root_person_id UUID,
    focus_person_id UUID,  -- The central person (grandfather) of the tree
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE families ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Allow authenticated to read families" ON families;
DROP POLICY IF EXISTS "Allow authenticated to insert families" ON families;
DROP POLICY IF EXISTS "Allow authenticated to update families" ON families;
DROP POLICY IF EXISTS "Allow authenticated to delete families" ON families;

-- Create permissive policies for authenticated users
CREATE POLICY "Allow authenticated to read families" ON families
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated to insert families" ON families
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated to update families" ON families
    FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated to delete families" ON families
    FOR DELETE TO authenticated USING (true);

-- Grant permissions
GRANT ALL ON families TO authenticated;
GRANT ALL ON families TO service_role;

-- Create persons table if not exists
CREATE TABLE IF NOT EXISTS persons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    gender TEXT CHECK (gender IN ('male', 'female')) DEFAULT 'male',
    birth_date DATE,
    death_date DATE,
    bio TEXT,
    occupation TEXT,
    photo_url TEXT,
    is_core_family BOOLEAN DEFAULT true,
    generation_level INTEGER DEFAULT 0,  -- 0 = focus person, negative = ancestors, positive = descendants
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add generation_level if column doesn't exist (for existing tables)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'persons' AND column_name = 'generation_level') THEN
        ALTER TABLE persons ADD COLUMN generation_level INTEGER DEFAULT 0;
    END IF;
END $$;

-- Add focus_person_id if column doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'families' AND column_name = 'focus_person_id') THEN
        ALTER TABLE families ADD COLUMN focus_person_id UUID REFERENCES persons(id);
    END IF;
END $$;

ALTER TABLE persons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated full access to persons" ON persons;
CREATE POLICY "Allow authenticated full access to persons" ON persons
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

GRANT ALL ON persons TO authenticated;

-- Create family_units table if not exists
CREATE TABLE IF NOT EXISTS family_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    partner1_id UUID REFERENCES persons(id) ON DELETE CASCADE,
    partner2_id UUID REFERENCES persons(id) ON DELETE CASCADE,
    marriage_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE family_units ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated full access to family_units" ON family_units;
CREATE POLICY "Allow authenticated full access to family_units" ON family_units
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

GRANT ALL ON family_units TO authenticated;

-- Create family_children table if not exists
CREATE TABLE IF NOT EXISTS family_children (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    family_unit_id UUID REFERENCES family_units(id) ON DELETE CASCADE,
    child_id UUID REFERENCES persons(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE family_children ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated full access to family_children" ON family_children;
CREATE POLICY "Allow authenticated full access to family_children" ON family_children
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

GRANT ALL ON family_children TO authenticated;

NOTIFY pgrst, 'reload config';

-- RPC Functions for Tree Editor (bypasses PostgREST cache issues)

-- Get all persons for a family
CREATE OR REPLACE FUNCTION get_family_persons(p_family_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(p))
    FROM (
      SELECT * FROM persons 
      WHERE family_id = p_family_id 
      ORDER BY birth_date ASC
    ) p
  );
END;
$$;

-- Get all family units for a family
CREATE OR REPLACE FUNCTION get_family_units(p_family_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(u))
    FROM (
      SELECT * FROM family_units 
      WHERE family_id = p_family_id
    ) u
  );
END;
$$;

-- Get all family children relationships
CREATE OR REPLACE FUNCTION get_family_children(p_family_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(c))
    FROM (
      SELECT * FROM family_children 
      WHERE family_id = p_family_id
    ) c
  );
END;
$$;

-- Get all families (for dashboard)
CREATE OR REPLACE FUNCTION get_all_families()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(f))
    FROM (
      SELECT * FROM families 
      ORDER BY created_at DESC
      LIMIT 10
    ) f
  );
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_family_persons TO authenticated;
GRANT EXECUTE ON FUNCTION get_family_units TO authenticated;
GRANT EXECUTE ON FUNCTION get_family_children TO authenticated;
GRANT EXECUTE ON FUNCTION get_all_families TO authenticated;

-- Helper function to generate slug from Arabic name
CREATE OR REPLACE FUNCTION generate_slug(p_name TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
    base_slug TEXT;
    final_slug TEXT;
    counter INTEGER := 1;
BEGIN
    -- Arabic to Latin transliteration mapping
    base_slug := lower(p_name);
    base_slug := replace(base_slug, 'ا', 'a');
    base_slug := replace(base_slug, 'أ', 'a');
    base_slug := replace(base_slug, 'إ', 'i');
    base_slug := replace(base_slug, 'آ', 'aa');
    base_slug := replace(base_slug, 'ب', 'b');
    base_slug := replace(base_slug, 'ت', 't');
    base_slug := replace(base_slug, 'ث', 'th');
    base_slug := replace(base_slug, 'ج', 'j');
    base_slug := replace(base_slug, 'ح', 'h');
    base_slug := replace(base_slug, 'خ', 'kh');
    base_slug := replace(base_slug, 'د', 'd');
    base_slug := replace(base_slug, 'ذ', 'dh');
    base_slug := replace(base_slug, 'ر', 'r');
    base_slug := replace(base_slug, 'ز', 'z');
    base_slug := replace(base_slug, 'س', 's');
    base_slug := replace(base_slug, 'ش', 'sh');
    base_slug := replace(base_slug, 'ص', 's');
    base_slug := replace(base_slug, 'ض', 'd');
    base_slug := replace(base_slug, 'ط', 't');
    base_slug := replace(base_slug, 'ظ', 'z');
    base_slug := replace(base_slug, 'ع', 'a');
    base_slug := replace(base_slug, 'غ', 'gh');
    base_slug := replace(base_slug, 'ف', 'f');
    base_slug := replace(base_slug, 'ق', 'q');
    base_slug := replace(base_slug, 'ك', 'k');
    base_slug := replace(base_slug, 'ل', 'l');
    base_slug := replace(base_slug, 'م', 'm');
    base_slug := replace(base_slug, 'ن', 'n');
    base_slug := replace(base_slug, 'ه', 'h');
    base_slug := replace(base_slug, 'و', 'w');
    base_slug := replace(base_slug, 'ي', 'y');
    base_slug := replace(base_slug, 'ى', 'a');
    base_slug := replace(base_slug, 'ة', 'h');
    base_slug := replace(base_slug, 'ء', 'a');
    
    -- Remove special characters and replace spaces with hyphens
    base_slug := regexp_replace(base_slug, '[^a-z0-9\s-]', '', 'g');
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := regexp_replace(base_slug, '-+', '-', 'g');
    base_slug := trim(both '-' from base_slug);
    
    -- If empty after processing, use 'family'
    IF base_slug = '' OR base_slug IS NULL THEN
        base_slug := 'family';
    END IF;
    
    final_slug := base_slug;
    
    -- Ensure uniqueness by adding numeric suffix if needed
    WHILE EXISTS (SELECT 1 FROM families WHERE slug = final_slug) LOOP
        final_slug := base_slug || '-' || counter;
        counter := counter + 1;
    END LOOP;
    
    RETURN final_slug;
END;
$$;

-- Create family RPC (bypasses PostgREST schema cache issues)
CREATE OR REPLACE FUNCTION create_family(
    p_name TEXT,
    p_description_ar TEXT DEFAULT NULL,
    p_description_en TEXT DEFAULT NULL,
    p_created_by UUID DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    new_family_id UUID;
    result json;
BEGIN
    INSERT INTO families (name, slug, description_ar, description_en, created_by)
    VALUES (
        p_name, 
        generate_slug(p_name),
        p_description_ar,
        p_description_en,
        COALESCE(p_created_by, auth.uid())
    )
    RETURNING id INTO new_family_id;
    
    SELECT row_to_json(f) INTO result
    FROM (SELECT * FROM families WHERE id = new_family_id) f;
    
    RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION create_family TO authenticated;

