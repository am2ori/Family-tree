-- RPC Functions for Tree Editor (bypasses PostgREST cache issues)

-- Get all persons for a family
CREATE OR REPLACE FUNCTION get_family_persons(p_family_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(p))
    FROM (
      SELECT * FROM persons 
      WHERE family_id = p_family_id 
      ORDER BY birth_date ASC
    ) p
  );
END;
$$;

-- Get all family units for a family
CREATE OR REPLACE FUNCTION get_family_units(p_family_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(u))
    FROM (
      SELECT * FROM family_units 
      WHERE family_id = p_family_id
    ) u
  );
END;
$$;

-- Get all family children relationships
CREATE OR REPLACE FUNCTION get_family_children(p_family_id UUID)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(c))
    FROM (
      SELECT * FROM family_children 
      WHERE family_id = p_family_id
    ) c
  );
END;
$$;

-- Get all families (for dashboard)
CREATE OR REPLACE FUNCTION get_all_families()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    SELECT json_agg(row_to_json(f))
    FROM (
      SELECT * FROM families 
      ORDER BY created_at DESC
      LIMIT 10
    ) f
  );
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_family_persons TO authenticated;
GRANT EXECUTE ON FUNCTION get_family_units TO authenticated;
GRANT EXECUTE ON FUNCTION get_family_children TO authenticated;
GRANT EXECUTE ON FUNCTION get_all_families TO authenticated;

NOTIFY pgrst, 'reload config';
