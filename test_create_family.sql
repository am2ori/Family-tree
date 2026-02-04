-- Test script for the updated create_family RPC function
-- This will test the slug generation and description field handling

-- First, let's test the slug generation function directly
SELECT generate_slug('آل الرشيد') as slug_1;
SELECT generate_slug('عائلة السعيد') as slug_2;
SELECT generate_slug('Al-Fulan') as slug_3;
SELECT generate_slug('Family Name') as slug_4;

-- Test the create_family function
DO $$
DECLARE
    test_family_result json;
BEGIN
    -- Test with Arabic name and both descriptions
    SELECT create_family(
        'آل الرشيد',
        'عائلة رشيد عريقة',
        'The distinguished Rashid family',
        NULL  -- Use auth.uid() instead
    ) INTO test_family_result;
    
    RAISE NOTICE 'Test family created: %', test_family_result;
    
    -- Test slug uniqueness by creating similar name
    SELECT create_family(
        'آل الرشيد',
        'فرع آخر من عائلة رشيد',
        'Another branch of Rashid family',
        NULL
    ) INTO test_family_result;
    
    RAISE NOTICE 'Second test family created: %', test_family_result;
END $$;

-- Check the results
SELECT id, name, slug, description_ar, description_en FROM families 
WHERE name LIKE '%آل الرشيد%' 
ORDER BY created_at DESC;