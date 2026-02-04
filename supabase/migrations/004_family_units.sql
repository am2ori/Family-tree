-- Create family_units table
-- Represents marriages/partnerships between two persons
CREATE TABLE family_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  partner1_id UUID REFERENCES persons(id) ON DELETE CASCADE NOT NULL,
  partner2_id UUID REFERENCES persons(id) ON DELETE CASCADE,
  marriage_date DATE,
  notes_ar TEXT,
  notes_en TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(partner1_id, partner2_id)
);

-- Indexes for performance
CREATE INDEX family_units_family_id_idx ON family_units(family_id);
CREATE INDEX family_units_partner1_idx ON family_units(partner1_id);
CREATE INDEX family_units_partner2_idx ON family_units(partner2_id);
CREATE INDEX family_units_marriage_date_idx ON family_units(marriage_date);

-- Comments for documentation
COMMENT ON TABLE family_units IS 'Represents one marriage/partnership between two persons';
COMMENT ON COLUMN family_units.family_id IS 'Links family unit to a specific family/tenant';
COMMENT ON COLUMN family_units.partner1_id IS 'First partner in the relationship (typically male in traditional families)';
COMMENT ON COLUMN family_units.partner2_id IS 'Second partner in the relationship (typically female in traditional families, can be null)';
COMMENT ON COLUMN family_units.marriage_date IS 'Date of marriage/partnership';
COMMENT ON COLUMN family_units.notes_ar IS 'Arabic notes about the family unit';
COMMENT ON COLUMN family_units.notes_en IS 'English notes about the family unit (for future use)';