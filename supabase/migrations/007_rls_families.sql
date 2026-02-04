-- RLS Policies for families table
-- Controls access to family information

-- Public policy - families are not directly accessible to anonymous users
-- All family data should be accessed through API routes or server components
CREATE POLICY "No anonymous access to families" ON families
  FOR ALL USING (false);

-- Authenticated users can only view their own family
CREATE POLICY "Users can view their family" ON families
  FOR SELECT USING (
    id IN (
      SELECT family_id FROM app_users WHERE id = auth.uid()
    )
  );

-- Admins and super_admins can update family information
CREATE POLICY "Admins can update family" ON families
  FOR UPDATE USING (
    id IN (
      SELECT family_id FROM app_users 
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- Only super_admins can create new families (for future SaaS multi-tenant support)
CREATE POLICY "Super admins can create families" ON families
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- Only super_admins can delete families
CREATE POLICY "Super admins can delete families" ON families
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM app_users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );