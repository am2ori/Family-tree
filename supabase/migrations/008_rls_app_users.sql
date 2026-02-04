-- RLS Policies for app_users table
-- Controls access to user profile information

-- Anonymous users have no access to user profiles
CREATE POLICY "No anonymous access to app_users" ON app_users
  FOR ALL USING (false);

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON app_users
  FOR SELECT USING (id = auth.uid());

-- Super admins can view all users in any family (for system administration)
CREATE POLICY "Super admins can view all users" ON app_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Admins can view users in their family only
CREATE POLICY "Admins can view family users" ON app_users
  FOR SELECT USING (
    id = auth.uid() AND role = 'admin' AND 
    family_id = (SELECT family_id FROM app_users WHERE id = auth.uid())
  );

-- Super admins can manage all users
CREATE POLICY "Super admins can manage all users" ON app_users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Admins can create other admins in their family (but not super_admins)
CREATE POLICY "Admins can create family admins" ON app_users
  FOR INSERT WITH CHECK (
    role IN ('admin', 'user') AND
    family_id = (SELECT family_id FROM app_users WHERE id = auth.uid()) AND
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can update non-admin users in their family
CREATE POLICY "Admins can update family users" ON app_users
  FOR UPDATE USING (
    family_id = (SELECT family_id FROM app_users WHERE id = auth.uid()) AND
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'admin'
    ) AND
    (CASE WHEN OLD.role = 'super_admin' THEN false ELSE true END)
  );