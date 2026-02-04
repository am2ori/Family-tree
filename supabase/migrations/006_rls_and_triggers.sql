-- Enable Row Level Security (RLS) on all tables
-- This ensures data is properly scoped by family_id and user role

-- Enable RLS on families table
ALTER TABLE families ENABLE ROW LEVEL SECURITY;

-- Enable RLS on app_users table  
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;

-- Enable RLS on persons table
ALTER TABLE persons ENABLE ROW LEVEL SECURITY;

-- Enable RLS on family_units table
ALTER TABLE family_units ENABLE ROW LEVEL SECURITY;

-- Enable RLS on family_children table
ALTER TABLE family_children ENABLE ROW LEVEL SECURITY;

-- Create trigger for updated_at timestamp
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at
CREATE TRIGGER handle_families_updated_at BEFORE UPDATE ON families FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_app_users_updated_at BEFORE UPDATE ON app_users FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_persons_updated_at BEFORE UPDATE ON persons FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_family_units_updated_at BEFORE UPDATE ON family_units FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER handle_family_children_updated_at BEFORE UPDATE ON family_children FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

COMMENT ON FUNCTION handle_updated_at() IS 'Automatically updates the updated_at timestamp when a row is modified';