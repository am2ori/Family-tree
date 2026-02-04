-- Create family_children table
-- Links children to family units
CREATE TABLE family_children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  family_unit_id UUID REFERENCES family_units(id) ON DELETE CASCADE NOT NULL,
  child_id UUID REFERENCES persons(id) ON DELETE CASCADE NOT NULL,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('biological', 'adopted', 'step')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(family_unit_id, child_id)
);

-- Indexes for performance
CREATE INDEX family_children_family_id_idx ON family_children(family_id);
CREATE INDEX family_children_family_unit_idx ON family_children(family_unit_id);
CREATE INDEX family_children_child_idx ON family_children(child_id);
CREATE INDEX family_children_relationship_type_idx ON family_children(relationship_type);

-- Comments for documentation
COMMENT ON TABLE family_children IS 'Links children to family units - many-to-many relationship';
COMMENT ON COLUMN family_children.family_id IS 'Links child relationship to a specific family/tenant';
COMMENT ON COLUMN family_children.family_unit_id IS 'References the family unit (parents)';
COMMENT ON COLUMN family_children.child_id IS 'References the child person';
COMMENT ON COLUMN family_children.relationship_type IS 'Type of relationship: biological, adopted, or step child';