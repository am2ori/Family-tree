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
COMMENT ON TABLE families IS 'Core families table - each represents a family/tenant in multi-tenant architecture';
COMMENT ON COLUMN families.name IS 'Family display name in Arabic';
COMMENT ON COLUMN families.slug IS 'Short identifier used in URLs or subdomains';