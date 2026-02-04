-- Force PostgREST to reload schema cache
-- Run this if you see errors like "Could not find column ... in schema cache"

-- 1. Reload config
NOTIFY pgrst, 'reload config';

-- 2. Verify permissions (re-granting helps wake up the cache sometimes)
GRANT ALL ON TABLE families TO authenticated;
GRANT ALL ON TABLE persons TO authenticated;
GRANT ALL ON TABLE family_units TO authenticated;
GRANT ALL ON TABLE family_children TO authenticated;

-- 3. Verify columns exist (just for sanity check output)
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'families' AND column_name IN ('created_by', 'focus_person_id', 'root_person_id');
