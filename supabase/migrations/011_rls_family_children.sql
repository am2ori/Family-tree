-- RLS Policies for family_children table
-- Controls access to child-parent relationships

-- Anonymous users have no direct access
CREATE POLICY "No anonymous access to family_children" ON family_children
  FOR ALL USING (false);

-- Authenticated users can view family children in their family
CREATE POLICY "Users can view family_children" ON family_children
  FOR SELECT USING (
    family_id IN (
      SELECT family_id FROM app_users WHERE id = auth.uid()
    )
  );

-- Admins and super_admins can manage family_children in their family
CREATE POLICY "Admins can manage family_children" ON family_children
  FOR ALL USING (
    family_id IN (
      SELECT family_id FROM app_users 
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- Function to get complete family tree data for public display
CREATE OR REPLACE FUNCTION get_family_tree_data(family_uuid UUID)
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  gender TEXT,
  birth_date DATE,
  death_date DATE,
  bio TEXT,
  occupation TEXT,
  photo_url TEXT,
  is_core_family BOOLEAN,
  partner_ids UUID[],
  child_ids UUID[],
  family_unit_ids UUID[]
) AS $$
BEGIN
  RETURN QUERY
  WITH person_rels AS (
    SELECT 
      p.id,
      p.full_name,
      p.gender,
      p.birth_date,
      p.death_date,
      CASE WHEN current_setting('request.jwt.claims.locale', true) = 'en' THEN p.bio_en ELSE p.bio_ar END as bio,
      p.occupation,
      p.photo_url,
      p.is_core_family,
      ARRAY_AGG(DISTINCT COALESCE(fu.partner2_id, fu.partner1_id)) FILTER (WHERE fu.id IS NOT NULL) as partner_ids,
      ARRAY_AGG(DISTINCT fc.child_id) FILTER (WHERE fc.child_id IS NOT NULL) as child_ids,
      ARRAY_AGG(DISTINCT fu.id) FILTER (WHERE fu.id IS NOT NULL) as family_unit_ids
    FROM persons p
    LEFT JOIN family_units fu ON (p.id = fu.partner1_id OR p.id = fu.partner2_id)
    LEFT JOIN family_children fc ON fu.id = fc.family_unit_id
    WHERE p.family_id = family_uuid
    GROUP BY p.id
  )
  SELECT * FROM person_rels;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_family_tree_data(UUID) IS 'Returns complete family tree data with relationships organized for tree display';