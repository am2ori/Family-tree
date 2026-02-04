-- Seed Data for Family Tree Application
-- Run this in Supabase SQL Editor after running clean_schema.sql

-- =============================================
-- 1. INSERT FAMILY
-- =============================================
INSERT INTO families (name, slug, description_ar, description_en, origin_city, origin_country)
VALUES (
  'آل الرشيد',
  'al-rashid',
  'عائلة الرشيد العريقة، عائلة عربية كريمة ذات تاريخ عريق ومكانة مرموقة في المجتمع.',
  'The noble Al-Rashid family, an honorable Arab family with a rich history and prestigious standing in the community.',
  'الرياض',
  'المملكة العربية السعودية'
);

-- Get the family ID for use in subsequent inserts
DO $$
DECLARE
  v_family_id UUID;
  v_grandfather_id UUID;
  v_grandmother_id UUID;
  v_father_id UUID;
  v_mother_id UUID;
  v_uncle_id UUID;
  v_aunt_id UUID;
  v_grandson1_id UUID;
  v_granddaughter_id UUID;
  v_grandson2_id UUID;
  v_grandparents_unit_id UUID;
  v_parents_unit_id UUID;
BEGIN
  -- Get family ID
  SELECT id INTO v_family_id FROM families WHERE slug = 'al-rashid';
  
  -- =============================================
  -- 2. INSERT PERSONS
  -- =============================================
  
  -- Grandfather (Root person)
  INSERT INTO persons (family_id, full_name, gender, birth_date, death_date, bio_ar, bio_en, occupation, is_core_family)
  VALUES (v_family_id, 'محمد بن عبدالله الرشيد', 'male', '1940-01-15', '2010-12-20',
    'جد العائلة، رجل أعمال ناجح ومؤسس العائلة. كان معروفاً بكرمه وحكمته.',
    'The family patriarch, a successful businessman and family founder. Known for his generosity and wisdom.',
    'رجل أعمال', true)
  RETURNING id INTO v_grandfather_id;
  
  -- Grandmother
  INSERT INTO persons (family_id, full_name, gender, birth_date, death_date, bio_ar, bio_en, occupation, is_core_family)
  VALUES (v_family_id, 'فاطمة بنت أحمد الرشيد', 'female', '1945-03-20', '2015-08-10',
    'جدة العائلة، امرأة صالحة وقادرة. كانت تعتبر أساس العائلة ومصدر القوة.',
    'The family matriarch, a righteous and capable woman. Considered the foundation and source of strength for the family.',
    'ربة منزل', true)
  RETURNING id INTO v_grandmother_id;
  
  -- Father
  INSERT INTO persons (family_id, full_name, gender, birth_date, bio_ar, bio_en, occupation, phone, is_core_family)
  VALUES (v_family_id, 'عبدالله محمد الرشيد', 'male', '1965-06-15',
    'الابن الأكبر، تابع خطى والده في أعمال العائلة وأكبرها بنجاح.',
    'The eldest son, followed in his fathers footsteps in the family business and expanded it successfully.',
    'مدير تنفيذي', '+966 50 123 4567', true)
  RETURNING id INTO v_father_id;
  
  -- Mother
  INSERT INTO persons (family_id, full_name, gender, birth_date, bio_ar, bio_en, occupation, is_core_family)
  VALUES (v_family_id, 'مريم بنت سعيد القحطاني', 'female', '1968-09-10',
    'زوجة عبدالله، أم الحنونة وداعمة لأسرتها.',
    'Abdullahs wife, a loving and supportive mother to her family.',
    'معلمة', false)
  RETURNING id INTO v_mother_id;
  
  -- Uncle
  INSERT INTO persons (family_id, full_name, gender, birth_date, bio_ar, bio_en, occupation, phone, is_core_family)
  VALUES (v_family_id, 'سالم محمد الرشيد', 'male', '1970-04-25',
    'الابن الثاني، طبيب مشهور في الرياض.',
    'The second son, a renowned doctor in Riyadh.',
    'طبيب', '+966 50 234 5678', true)
  RETURNING id INTO v_uncle_id;
  
  -- Aunt
  INSERT INTO persons (family_id, full_name, gender, birth_date, bio_ar, bio_en, occupation, phone, is_core_family)
  VALUES (v_family_id, 'نورة محمد الرشيد', 'female', '1972-11-30',
    'الابنة الوحيدة، محامية ناجحة تدافع عن حقوق المرأة.',
    'The only daughter, a successful lawyer advocating for womens rights.',
    'محامية', '+966 50 345 6789', true)
  RETURNING id INTO v_aunt_id;
  
  -- Grandson 1
  INSERT INTO persons (family_id, full_name, gender, birth_date, bio_ar, bio_en, occupation, is_core_family)
  VALUES (v_family_id, 'محمد عبدالله الرشيد', 'male', '1990-07-15',
    'حفيد العائلة، مهندس برمجيات يعمل في شركة تقنية كبرى.',
    'Family grandson, a software engineer working at a major tech company.',
    'مهندس برمجيات', true)
  RETURNING id INTO v_grandson1_id;
  
  -- Granddaughter
  INSERT INTO persons (family_id, full_name, gender, birth_date, bio_ar, bio_en, occupation, is_core_family)
  VALUES (v_family_id, 'فاطمة عبدالله الرشيد', 'female', '1992-03-20',
    'حفيدة العائلة، طبيبة أطفال تحب مساعدة الأطفال.',
    'Family granddaughter, a pediatrician who loves helping children.',
    'طبيبة أطفال', true)
  RETURNING id INTO v_granddaughter_id;
  
  -- Grandson 2
  INSERT INTO persons (family_id, full_name, gender, birth_date, bio_ar, bio_en, occupation, is_core_family)
  VALUES (v_family_id, 'خالد عبدالله الرشيد', 'male', '1995-12-10',
    'حفيد العائلة، رائد أعمال شاب يدير شركة ناشئة.',
    'Family grandson, a young entrepreneur running a startup company.',
    'رائد أعمال', true)
  RETURNING id INTO v_grandson2_id;
  
  -- =============================================
  -- 3. INSERT FAMILY UNITS (Marriages)
  -- =============================================
  
  -- Grandparents Unit
  INSERT INTO family_units (family_id, partner1_id, partner2_id, marriage_date, notes_ar, notes_en)
  VALUES (v_family_id, v_grandfather_id, v_grandmother_id, '1960-06-01',
    'زواج أسري قوي استمر لمدة 50 عاماً.',
    'A strong family marriage that lasted 50 years.')
  RETURNING id INTO v_grandparents_unit_id;
  
  -- Parents Unit
  INSERT INTO family_units (family_id, partner1_id, partner2_id, marriage_date, notes_ar, notes_en)
  VALUES (v_family_id, v_father_id, v_mother_id, '1988-12-15',
    'زواج سعيد أسرة متماسكة.',
    'A happy marriage with a cohesive family.')
  RETURNING id INTO v_parents_unit_id;
  
  -- =============================================
  -- 4. INSERT FAMILY CHILDREN (Parent-Child Relationships)
  -- =============================================
  
  -- Children of Grandparents
  INSERT INTO family_children (family_id, family_unit_id, child_id, relationship_type)
  VALUES 
    (v_family_id, v_grandparents_unit_id, v_father_id, 'biological'),
    (v_family_id, v_grandparents_unit_id, v_uncle_id, 'biological'),
    (v_family_id, v_grandparents_unit_id, v_aunt_id, 'biological');
  
  -- Children of Parents
  INSERT INTO family_children (family_id, family_unit_id, child_id, relationship_type)
  VALUES 
    (v_family_id, v_parents_unit_id, v_grandson1_id, 'biological'),
    (v_family_id, v_parents_unit_id, v_granddaughter_id, 'biological'),
    (v_family_id, v_parents_unit_id, v_grandson2_id, 'biological');
  
  -- =============================================
  -- 5. SET ROOT PERSON
  -- =============================================
  UPDATE families SET root_person_id = v_grandfather_id WHERE id = v_family_id;
  
  RAISE NOTICE 'Seed data inserted successfully!';
  RAISE NOTICE 'Family: آل الرشيد (Al-Rashid)';
  RAISE NOTICE 'Persons: 9';
  RAISE NOTICE 'Family Units: 2';
  RAISE NOTICE 'Child Relationships: 6';
  
END $$;

-- =============================================
-- 6. CREATE ADMIN USER PROFILE (if auth user exists)
-- =============================================
-- Note: This requires the admin user to be created in Supabase Auth first
-- Email: admin@admin.com

DO $$
DECLARE
  v_admin_id UUID;
  v_family_id UUID;
BEGIN
  -- Try to find admin user
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@admin.com';
  
  IF v_admin_id IS NOT NULL THEN
    SELECT id INTO v_family_id FROM families WHERE slug = 'al-rashid';
    
    INSERT INTO app_users (id, family_id, role, full_name)
    VALUES (v_admin_id, v_family_id, 'super_admin', 'مدير النظام')
    ON CONFLICT (id) DO NOTHING;
    
    RAISE NOTICE 'Admin user profile created for admin@admin.com';
  ELSE
    RAISE NOTICE 'Admin user not found in auth.users. Please create user with email: admin@admin.com first.';
  END IF;
END $$;

-- =============================================
-- VERIFICATION QUERY
-- =============================================
SELECT 
  'families' as table_name, COUNT(*) as count FROM families
UNION ALL
SELECT 'persons', COUNT(*) FROM persons
UNION ALL
SELECT 'family_units', COUNT(*) FROM family_units
UNION ALL
SELECT 'family_children', COUNT(*) FROM family_children
UNION ALL
SELECT 'app_users', COUNT(*) FROM app_users;
