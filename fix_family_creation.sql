-- Apply the updated create_family function fixes immediately
-- This script should be run to fix the immediate error

-- First, create the helper function for slug generation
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

-- Drop and recreate the create_family function with correct signature
DROP FUNCTION IF EXISTS create_family;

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

-- Grant permissions
GRANT EXECUTE ON FUNCTION create_family TO authenticated;
GRANT EXECUTE ON FUNCTION generate_slug TO authenticated;

-- Test the functions
SELECT generate_slug('test family') as test_slug;

NOTIFY pgrst, 'reload config';