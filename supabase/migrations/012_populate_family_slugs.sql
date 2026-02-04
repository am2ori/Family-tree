-- Migration to populate slug field for existing families
-- This should be run once to fix any existing families without slugs

-- Update existing families that don't have slugs yet
UPDATE families 
SET slug = CASE 
    WHEN name IS NULL OR name = '' THEN 'family'
    ELSE generate_slug(name)
END
WHERE slug IS NULL OR slug = '';

-- Grant permission to use the generate_slug function for this migration
DO $$
BEGIN
    -- Check if generate_slug function exists
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'generate_slug') THEN
        -- Function exists, migration can proceed
        RAISE NOTICE 'generate_slug function exists, updating families without slugs';
    ELSE
        -- Function doesn't exist, create it temporarily for migration
        RAISE NOTICE 'create_family function not found, creating generate_slug function first';
        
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
    END IF;
END $$;

-- Now update all families without slugs
UPDATE families 
SET slug = CASE 
    WHEN name IS NULL OR name = '' THEN 'family'
    ELSE generate_slug(name)
END
WHERE slug IS NULL OR slug = '';

-- Log the results
DO $$
DECLARE
    updated_count INTEGER;
BEGIN
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RAISE NOTICE 'Migration completed: % families updated with slugs', updated_count;
END $$;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload config';