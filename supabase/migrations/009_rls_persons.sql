-- RLS Policies for persons table
-- Controls access to person information with privacy rules

-- Anonymous users have no direct access - should access via API routes
CREATE POLICY "No anonymous direct access to persons" ON persons
  FOR ALL USING (false);

-- Authenticated users can view persons in their family
CREATE POLICY "Users can view family persons" ON persons
  FOR SELECT USING (
    family_id IN (
      SELECT family_id FROM app_users WHERE id = auth.uid()
    )
  );

-- Admins and super_admins can manage persons in their family
CREATE POLICY "Admins can manage persons" ON persons
  FOR ALL USING (
    family_id IN (
      SELECT family_id FROM app_users 
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- Policy for public access through API routes or server components
-- This would be used when exposing data to the public
-- The actual implementation should filter sensitive fields at the API level
CREATE POLICY "Public view limited person data" ON persons
  FOR SELECT USING (
    -- This policy would be used with an additional security definer function
    -- to expose only non-sensitive information
    false -- Disabled by default, enable via API routes only
  );

-- Function to get public-safe person data
CREATE OR REPLACE FUNCTION get_public_person_data(family_uuid UUID)
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  gender TEXT,
  birth_date DATE,
  death_date DATE,
  bio TEXT,
  occupation TEXT,
  photo_url TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.full_name,
    p.gender,
    p.birth_date,
    p.death_date,
    CASE WHEN current_setting('request.jwt.claims.locale', true) = 'en' THEN p.bio_en ELSE p.bio_ar END as bio,
    p.occupation,
    p.photo_url
  FROM persons p
  WHERE p.family_id = family_uuid
  AND p.is_core_family = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_public_person_data(UUID) IS 'Returns public-safe person data with proper locale handling';