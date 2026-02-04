-- Create families table
-- Core tenant table for multi-tenant architecture
CREATE TABLE families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description_ar TEXT,
  description_en TEXT,
  origin_city TEXT,
  origin_country TEXT,
  logo_url TEXT,
  root_person_id UUID REFERENCES persons(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX families_slug_idx ON families(slug);
CREATE INDEX families_root_person_idx ON families(root_person_id);

-- Comments for documentation
COMMENT ON TABLE families IS 'Core families table - each represents a family/tenant in the multi-tenant architecture';
COMMENT ON COLUMN families.name IS 'Family display name in Arabic (e.g. "عائلة فلان")';
COMMENT ON COLUMN families.slug IS 'Short identifier used in URLs or subdomains (e.g. "al-fulan-family")';
COMMENT ON COLUMN families.description_ar IS 'Long Arabic description of the family';
COMMENT ON COLUMN families.description_en IS 'Long English description of the family (for future use)';
COMMENT ON COLUMN families.origin_city IS 'City of family origin';
COMMENT ON COLUMN families.origin_country IS 'Country of family origin';
COMMENT ON COLUMN families.logo_url IS 'URL to family logo image in Supabase Storage';
COMMENT ON COLUMN families.root_person_id IS 'Main root person of the tree (e.g. grandfather)';