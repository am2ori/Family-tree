-- Simple fix script - just test basic insert without RPC
-- Run this in your Supabase SQL editor to verify the fix

-- First, check what columns families table actually has
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'families' 
ORDER BY ordinal_position;

-- Test simple insert with required fields only
INSERT INTO families (name, slug, description_ar, description_en, created_by)
VALUES (
    'Test Family ' || now(),
    'test-family-' || extract(epoch from now()),
    'وصف تجريبي',
    'Test description',
    NULL
)
RETURNING id, name, slug, created_at;

-- Check all families
SELECT id, name, slug, description_ar, description_en, created_at 
FROM families 
ORDER BY created_at DESC LIMIT 5;