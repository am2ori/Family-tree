-- Create persons table
-- Core table for all people in family tree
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

-- Indexes for performance
CREATE INDEX persons_family_id_idx ON persons(family_id);
CREATE INDEX persons_gender_idx ON persons(gender);
CREATE INDEX persons_is_core_family_idx ON persons(is_core_family);
CREATE INDEX persons_birth_date_idx ON persons(birth_date);

-- Comments for documentation
COMMENT ON TABLE persons IS 'Core table for all people in family tree';
COMMENT ON COLUMN persons.family_id IS 'Links person to a specific family/tenant';
COMMENT ON COLUMN persons.full_name IS 'Full name of the person';
COMMENT ON COLUMN persons.gender IS 'Gender: male or female';
COMMENT ON COLUMN persons.birth_date IS 'Date of birth';
COMMENT ON COLUMN persons.death_date IS 'Date of death';
COMMENT ON COLUMN persons.bio_ar IS 'Arabic biography';
COMMENT ON COLUMN persons.bio_en IS 'English biography';
COMMENT ON COLUMN persons.occupation IS 'Occupation or profession';
COMMENT ON COLUMN persons.phone IS 'Phone number';
COMMENT ON COLUMN persons.is_core_family IS 'Core family member vs spouse from outside';
COMMENT ON COLUMN persons.photo_url IS 'URL to person photo';