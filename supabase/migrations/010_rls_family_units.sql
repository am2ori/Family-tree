-- RLS Policies for family_units table
-- Controls access to marriage/partnership information

-- Anonymous users have no direct access
CREATE POLICY "No anonymous access to family_units" ON family_units
  FOR ALL USING (false);

-- Authenticated users can view family units in their family
CREATE POLICY "Users can view family units" ON family_units
  FOR SELECT USING (
    family_id IN (
      SELECT family_id FROM app_users WHERE id = auth.uid()
    )
  );

-- Admins and super_admins can manage family units in their family
CREATE POLICY "Admins can manage family_units" ON family_units
  FOR ALL USING (
    family_id IN (
      SELECT family_id FROM app_users 
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- Function to get public-safe family unit data
CREATE OR REPLACE FUNCTION get_public_family_unit_data(family_uuid UUID)
RETURNS TABLE (
  id UUID,
  partner1_id UUID,
  partner1_name TEXT,
  partner2_id UUID,
  partner2_name TEXT,
  marriage_date DATE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    fu.id,
    fu.partner1_id,
    p1.full_name as partner1_name,
    fu.partner2_id,
    COALESCE(p2.full_name, '') as partner2_name,
    fu.marriage_date
  FROM family_units fu
  LEFT JOIN persons p1 ON fu.partner1_id = p1.id
  LEFT JOIN persons p2 ON fu.partner2_id = p2.id
  WHERE fu.family_id = family_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_public_family_unit_data(UUID) IS 'Returns public-safe family unit data with partner names';