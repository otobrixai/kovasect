-- Complete RLS Policies for Multi-Tenant Security
-- These policies ensure strict data isolation between organizations

-- ============================================================================
-- HELPER FUNCTIONS (Prevent RLS Recursion)
-- ============================================================================

-- Helper to get user's organizations safely (bypassing RLS recursion)
CREATE OR REPLACE FUNCTION public.get_auth_user_org_ids()
RETURNS UUID[]
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT COALESCE(array_agg(organization_id), '{}')
  FROM public.organization_members
  WHERE user_id = auth.uid();
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.get_auth_user_org_ids TO authenticated, anon;

-- ============================================================================
-- ORGANIZATIONS TABLE
-- ============================================================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their orgs" ON organizations;
DROP POLICY IF EXISTS "Users can update their orgs" ON organizations;
DROP POLICY IF EXISTS "Users can delete their orgs" ON organizations;

-- Users can only view organizations they are members of
CREATE POLICY "Users can view their orgs" ON organizations
FOR SELECT USING (
  id = ANY(get_auth_user_org_ids())
);

-- Only admins can update their organization
CREATE POLICY "Admins can update org" ON organizations
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM organization_members 
    WHERE organization_id = organizations.id 
    AND user_id = auth.uid()
    AND role = 'admin'
  )
);

-- Only admins can delete their organization (soft delete recommended in production)
CREATE POLICY "Admins can delete org" ON organizations
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM organization_members 
    WHERE organization_id = organizations.id 
    AND user_id = auth.uid()
    AND role = 'admin'
  )
);

-- ============================================================================
-- ORGANIZATION_MEMBERS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view org members" ON organization_members;
DROP POLICY IF EXISTS "Admins can manage members" ON organization_members;
DROP POLICY IF EXISTS "Admins can add members" ON organization_members;
DROP POLICY IF EXISTS "Admins can remove members" ON organization_members;

-- Members can view other members in their organizations
-- DISABLED due to recursion risk. For now, users can only view their OWN membership.
-- CREATE POLICY "Users can view org members" ON organization_members
-- FOR SELECT USING (
--   organization_id = ANY(get_auth_user_org_ids())
-- );

-- Users can ALWAYS view their own membership rows
-- This ensures getUserOrg works efficiently
CREATE POLICY "Users can view own member row" ON organization_members
FOR SELECT USING (
  user_id = auth.uid()
);

-- Only admins can add new members
CREATE POLICY "Admins can add members" ON organization_members
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM organization_members om
    WHERE om.organization_id = organization_members.organization_id
    AND om.user_id = auth.uid()
    AND om.role = 'admin'
  )
);

-- Only admins can update member roles
CREATE POLICY "Admins can update members" ON organization_members
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM organization_members om
    WHERE om.organization_id = organization_members.organization_id
    AND om.user_id = auth.uid()
    AND om.role = 'admin'
  )
);

-- Only admins can remove members
CREATE POLICY "Admins can remove members" ON organization_members
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM organization_members om
    WHERE om.organization_id = organization_members.organization_id
    AND om.user_id = auth.uid()
    AND om.role = 'admin'
  )
);

-- ============================================================================
-- TASKS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Users can view org tasks" ON tasks;
DROP POLICY IF EXISTS "Users can create tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update tasks" ON tasks;
DROP POLICY IF EXISTS "Users can delete tasks" ON tasks;

-- Users can only view tasks from their organizations
CREATE POLICY "Users can view org tasks" ON tasks
FOR SELECT USING (
  organization_id = ANY(get_auth_user_org_ids())
);

-- Users can create tasks in their organizations
CREATE POLICY "Users can create tasks" ON tasks
FOR INSERT WITH CHECK (
  organization_id = ANY(get_auth_user_org_ids())
  AND created_by = auth.uid()
);

-- Users can update tasks in their organizations
CREATE POLICY "Users can update tasks" ON tasks
FOR UPDATE USING (
  organization_id = ANY(get_auth_user_org_ids())
);

-- Users can delete tasks they created, admins can delete any task in their org
CREATE POLICY "Users can delete tasks" ON tasks
FOR DELETE USING (
  organization_id = ANY(get_auth_user_org_ids())
  AND (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_id = tasks.organization_id
      AND user_id = auth.uid()
      AND role = 'admin'
    )
  )
);
