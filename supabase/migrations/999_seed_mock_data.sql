-- MOCK DATA SEED FOR PORTFOLIO DEMONSTRATION
-- Version: 999_seed_mock_data
-- Description: Comprehensive mock data for showcasing multi-tenant isolation
-- 
-- WARNING: This is for DEVELOPMENT/DEMO purposes only
-- DO NOT run this in production
--
-- This seed demonstrates:
-- 1. Multiple organizations with different team sizes
-- 2. Users with varying roles (admin, member)
-- 3. Cross-organization membership scenarios
-- 4. Realistic task data with different statuses
-- 5. Data isolation between organizations

-- ============================================================================
-- STEP 1: Create Mock Users
-- ============================================================================
-- Note: In production, users are created via Supabase Auth
-- For demo purposes, we'll create mock user IDs that would exist in auth.users
-- You'll need to create actual users via the signup flow

-- Mock User IDs (these should match actual auth.users entries)
-- In a real scenario, you'd create these users via the signup endpoint
-- For this demo, we'll use placeholder UUIDs

-- ============================================================================
-- STEP 2: Create Organizations
-- ============================================================================

-- Organization 1: TechCorp (Large team, established)
INSERT INTO organizations (id, name, slug, created_at)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'TechCorp Solutions', 'techcorp', NOW() - INTERVAL '6 months')
ON CONFLICT (id) DO NOTHING;

-- Organization 2: StartupXYZ (Small team, new)
INSERT INTO organizations (id, name, slug, created_at)
VALUES 
  ('22222222-2222-2222-2222-222222222222', 'StartupXYZ', 'startupxyz', NOW() - INTERVAL '2 months')
ON CONFLICT (id) DO NOTHING;

-- Organization 3: DesignStudio (Medium team, creative)
INSERT INTO organizations (id, name, slug, created_at)
VALUES 
  ('33333333-3333-3333-3333-333333333333', 'DesignStudio Pro', 'designstudio', NOW() - INTERVAL '1 year')
ON CONFLICT (id) DO NOTHING;

-- Organization 4: ConsultingCo (Enterprise, multiple projects)
INSERT INTO organizations (id, name, slug, created_at)
VALUES 
  ('44444444-4444-4444-4444-444444444444', 'ConsultingCo Global', 'consultingco', NOW() - INTERVAL '3 years')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- STEP 3: Create Organization Members
-- ============================================================================
-- Note: These user_id values should correspond to actual auth.users entries
-- For demo purposes, you'll need to:
-- 1. Create users via signup (email/password)
-- 2. Get their UUIDs from auth.users
-- 3. Update these INSERT statements with real UUIDs
-- OR use the TypeScript seeding script which handles this automatically

-- Example structure (commented out - use TypeScript seeder instead):
-- 
-- TechCorp Members
-- INSERT INTO organization_members (organization_id, user_id, role)
-- VALUES 
--   ('11111111-1111-1111-1111-111111111111', 'USER_UUID_1', 'admin'),
--   ('11111111-1111-1111-1111-111111111111', 'USER_UUID_2', 'member'),
--   ('11111111-1111-1111-1111-111111111111', 'USER_UUID_3', 'member');

-- ============================================================================
-- STEP 4: Create Mock Tasks
-- ============================================================================
-- Note: These also require real user_id values from auth.users
-- Use the TypeScript seeding script for automatic population

-- TechCorp Tasks (High activity, diverse statuses)
-- Example structure:
-- INSERT INTO tasks (organization_id, created_by, title, description, status, created_at)
-- VALUES 
--   ('11111111-1111-1111-1111-111111111111', 'USER_UUID_1', 
--    'Implement user authentication', 
--    'Set up Supabase Auth with email/password flow', 
--    'done', 
--    NOW() - INTERVAL '5 days');

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================
-- Run these to verify the seed data was created correctly

-- Check organizations
-- SELECT id, name, slug, created_at FROM organizations ORDER BY created_at;

-- Check member counts per organization
-- SELECT 
--   o.name,
--   COUNT(om.id) as member_count
-- FROM organizations o
-- LEFT JOIN organization_members om ON o.id = om.organization_id
-- GROUP BY o.id, o.name
-- ORDER BY o.name;

-- Check task counts per organization
-- SELECT 
--   o.name,
--   COUNT(t.id) as task_count,
--   COUNT(CASE WHEN t.status = 'done' THEN 1 END) as completed,
--   COUNT(CASE WHEN t.status = 'in_progress' THEN 1 END) as in_progress,
--   COUNT(CASE WHEN t.status = 'todo' THEN 1 END) as todo
-- FROM organizations o
-- LEFT JOIN tasks t ON o.id = t.organization_id
-- GROUP BY o.id, o.name
-- ORDER BY o.name;

-- ============================================================================
-- NOTES FOR PORTFOLIO DEMONSTRATION
-- ============================================================================
-- 
-- This seed file creates the organizational structure for demo purposes.
-- To fully populate with users and tasks, use the TypeScript seeding script:
-- 
-- npm run seed
-- 
-- The TypeScript script will:
-- 1. Create actual auth users via Supabase Auth
-- 2. Link them to organizations with appropriate roles
-- 3. Generate realistic task data
-- 4. Demonstrate multi-tenant isolation
-- 
-- For manual testing of RLS policies:
-- 1. Sign up as different users
-- 2. Join different organizations
-- 3. Verify you can only see tasks from your organizations
-- 4. Test that admins can modify all org tasks
-- 5. Test that members can only modify their own tasks
