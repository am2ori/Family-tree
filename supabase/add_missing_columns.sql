-- Migration: Add missing columns to existing tables
-- Run this script to fix "column does not exist" errors
-- Safe to run multiple times (idempotent)

-- =============================================
-- FAMILIES TABLE - Add missing columns
-- =============================================
DO $$ 
BEGIN
    -- Add description column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'families' AND column_name = 'description') THEN
        ALTER TABLE families ADD COLUMN description TEXT;
        RAISE NOTICE 'Added column: families.description';
    END IF;
    
    -- Add logo_url column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'families' AND column_name = 'logo_url') THEN
        ALTER TABLE families ADD COLUMN logo_url TEXT;
        RAISE NOTICE 'Added column: families.logo_url';
    END IF;
    
    -- Add created_by column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'families' AND column_name = 'created_by') THEN
        ALTER TABLE families ADD COLUMN created_by UUID REFERENCES auth.users(id);
        RAISE NOTICE 'Added column: families.created_by';
    END IF;
    
    -- Add root_person_id column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'families' AND column_name = 'root_person_id') THEN
        ALTER TABLE families ADD COLUMN root_person_id UUID;
        RAISE NOTICE 'Added column: families.root_person_id';
    END IF;
    
    -- Add focus_person_id column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'families' AND column_name = 'focus_person_id') THEN
        ALTER TABLE families ADD COLUMN focus_person_id UUID;
        RAISE NOTICE 'Added column: families.focus_person_id';
    END IF;
    
    -- Add updated_at column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'families' AND column_name = 'updated_at') THEN
        ALTER TABLE families ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
        RAISE NOTICE 'Added column: families.updated_at';
    END IF;
END $$;

-- =============================================
-- PERSONS TABLE - Add missing columns
-- =============================================
DO $$ 
BEGIN
    -- Add generation_level column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'persons' AND column_name = 'generation_level') THEN
        ALTER TABLE persons ADD COLUMN generation_level INTEGER DEFAULT 0;
        RAISE NOTICE 'Added column: persons.generation_level';
    END IF;
END $$;

-- =============================================
-- Verify columns exist (output for confirmation)
-- =============================================
SELECT 
    table_name, 
    column_name, 
    data_type 
FROM information_schema.columns 
WHERE table_name IN ('families', 'persons')
  AND column_name IN ('description', 'created_by', 'focus_person_id', 'generation_level', 'logo_url')
ORDER BY table_name, column_name;

-- Force PostgREST to reload schema
NOTIFY pgrst, 'reload config';

-- =============================================
-- CREATE RPC FUNCTION (if not exists)
-- =============================================
CREATE OR REPLACE FUNCTION create_family(
    p_name TEXT,
    p_description TEXT DEFAULT NULL,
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
    INSERT INTO families (name, description, created_by)
    VALUES (p_name, p_description, COALESCE(p_created_by, auth.uid()))
    RETURNING id INTO new_family_id;
    
    SELECT row_to_json(f) INTO result
    FROM (SELECT * FROM families WHERE id = new_family_id) f;
    
    RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION create_family TO authenticated;

SELECT 'Migration completed successfully!' as status;
