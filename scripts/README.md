# Mock Data Seeding for Kovasect Portfolio

This directory contains scripts to populate your Kovasect instance with realistic demo data for portfolio demonstration purposes.

## Overview

The seeding process creates:

- **4 Organizations** with different team sizes and maturity levels
- **10+ Demo Users** with varying roles (admin/member)
- **30+ Tasks** across different organizations with realistic statuses
- **Cross-organization memberships** to demonstrate multi-tenant capabilities

## Prerequisites

Before running the seed script, ensure you have:

1. **Supabase Project Set Up**
   - Local Supabase instance running OR
   - Remote Supabase project configured

2. **Environment Variables**

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

   ⚠️ **Important**: You need the `SUPABASE_SERVICE_ROLE_KEY` (not the anon key) to create users programmatically.

3. **Migrations Applied**

   ```bash
   # If using local Supabase
   npx supabase db reset

   # If using remote Supabase
   npx supabase db push
   ```

## Running the Seed Script

### Option 1: TypeScript Seeder (Recommended)

This creates actual users via Supabase Auth and populates all data:

```bash
# From the project root
npm run seed
```

This will:

1. Create 4 organizations
2. Create 10+ users with authentication
3. Link users to organizations with appropriate roles
4. Generate 30+ realistic tasks

### Option 2: SQL Migration Only

If you only want to create the organization structure:

```bash
# This only creates organizations, not users or tasks
npx supabase db push
```

## Demo Organizations

### 1. TechCorp Solutions (`techcorp`)

- **Created**: 6 months ago
- **Team Size**: 4 members
- **Focus**: Software development
- **Tasks**: 9 tasks (3 done, 2 in progress, 4 todo)

**Members**:

- Alice Johnson (admin) - also member of StartupXYZ
- Bob Smith (member)
- Charlie Davis (member)
- Diana Martinez (member)

### 2. StartupXYZ (`startupxyz`)

- **Created**: 2 months ago
- **Team Size**: 3 members
- **Focus**: Early-stage startup
- **Tasks**: 6 tasks (2 done, 2 in progress, 2 todo)

**Members**:

- Eve Wilson (admin)
- Frank Brown (member)
- Alice Johnson (member) - cross-org membership

### 3. DesignStudio Pro (`designstudio`)

- **Created**: 1 year ago
- **Team Size**: 3 members
- **Focus**: Creative agency
- **Tasks**: 7 tasks (2 done, 3 in progress, 2 todo)

**Members**:

- Grace Lee (admin)
- Henry Chen (admin)
- Iris Patel (member)

### 4. ConsultingCo Global (`consultingco`)

- **Created**: 3 years ago
- **Team Size**: 2 members
- **Focus**: Enterprise consulting
- **Tasks**: 6 tasks (2 done, 2 in progress, 2 todo)

**Members**:

- Jack Thompson (admin)
- Karen White (member)

## Demo Credentials

### Primary Demo Account

```
Email: alice@techcorp.demo
Password: Demo123!@#
Organizations: TechCorp (admin), StartupXYZ (member)
```

This account demonstrates:

- Admin capabilities in TechCorp
- Member capabilities in StartupXYZ
- Cross-organization membership

### Other Demo Accounts

```
Email: eve@startupxyz.demo
Password: Demo123!@#
Organizations: StartupXYZ (admin)
```

```
Email: grace@designstudio.demo
Password: Demo123!@#
Organizations: DesignStudio Pro (admin)
```

All demo accounts use the same password: `Demo123!@#`

## Testing Multi-Tenant Isolation

### Test Scenario 1: Data Isolation

1. Log in as `alice@techcorp.demo`
2. Note the tasks visible (should only see TechCorp and StartupXYZ tasks)
3. Log out and log in as `eve@startupxyz.demo`
4. Note the tasks visible (should only see StartupXYZ tasks)
5. Verify Alice's TechCorp tasks are NOT visible to Eve

### Test Scenario 2: Role-Based Access

1. Log in as `alice@techcorp.demo` (admin of TechCorp)
2. Try to delete any task in TechCorp (should succeed)
3. Switch to StartupXYZ context (where Alice is a member)
4. Try to delete a task created by Eve (should fail or be restricted)

### Test Scenario 3: Cross-Organization Membership

1. Log in as `alice@techcorp.demo`
2. Switch between TechCorp and StartupXYZ organizations
3. Verify different tasks are visible in each organization
4. Verify role changes (admin in TechCorp, member in StartupXYZ)

## Verification Queries

Run these SQL queries in Supabase SQL Editor to verify the seed data:

### Check Organizations

```sql
SELECT id, name, slug, created_at
FROM organizations
ORDER BY created_at;
```

### Check Member Distribution

```sql
SELECT
  o.name,
  COUNT(om.id) as member_count,
  COUNT(CASE WHEN om.role = 'admin' THEN 1 END) as admin_count,
  COUNT(CASE WHEN om.role = 'member' THEN 1 END) as member_count
FROM organizations o
LEFT JOIN organization_members om ON o.id = om.organization_id
GROUP BY o.id, o.name
ORDER BY o.name;
```

### Check Task Distribution

```sql
SELECT
  o.name,
  COUNT(t.id) as total_tasks,
  COUNT(CASE WHEN t.status = 'done' THEN 1 END) as completed,
  COUNT(CASE WHEN t.status = 'in_progress' THEN 1 END) as in_progress,
  COUNT(CASE WHEN t.status = 'todo' THEN 1 END) as todo
FROM organizations o
LEFT JOIN tasks t ON o.id = t.organization_id
GROUP BY o.id, o.name
ORDER BY o.name;
```

### Verify RLS is Working

```sql
-- This should return 0 rows when run as a regular user
-- (not service role) who doesn't belong to any organization
SELECT * FROM tasks;
```

## Cleaning Up

To remove all seeded data:

```bash
# Reset the entire database (WARNING: Deletes ALL data)
npx supabase db reset

# Or manually delete via SQL
DELETE FROM tasks;
DELETE FROM organization_members;
DELETE FROM organizations;
-- Note: Users in auth.users need to be deleted via Supabase Auth Admin
```

## Troubleshooting

### "Missing environment variables" Error

- Ensure `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set
- Check `.env.local` file in `apps/web` directory

### "Failed to create user" Error

- Verify your Supabase project allows email/password authentication
- Check that email confirmations are disabled for development
- Ensure service role key has admin privileges

### "RLS policy violation" Error

- The seeder uses service role key which bypasses RLS
- If you see this error, check your environment variables
- Ensure you're using `SUPABASE_SERVICE_ROLE_KEY` not `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Tasks Not Visible After Login

- Verify RLS policies are applied (run migration 002_rls_policies.sql)
- Check that the user is a member of at least one organization
- Verify organization_members table has correct entries

## Portfolio Demonstration Tips

When showcasing this project:

1. **Highlight Multi-Tenancy**
   - Show how Alice can see different data in different organizations
   - Demonstrate that Eve cannot see TechCorp data

2. **Emphasize Security**
   - Show the RLS policies in the database
   - Attempt to access another org's data via direct API calls (should fail)
   - Demonstrate that frontend filtering is backed by database-level security

3. **Show Role-Based Access**
   - Compare admin vs member capabilities
   - Show how admins can manage all org data
   - Show how members are restricted to their own data

4. **Explain Architecture**
   - Walk through the database schema
   - Explain the organization_members junction table
   - Show how RLS policies reference auth.uid() and organization_members

## Next Steps

After seeding:

1. **Test the Application**
   - Log in with different demo accounts
   - Create, update, and delete tasks
   - Switch between organizations

2. **Verify Security**
   - Try to access other organizations' data
   - Test RLS policies with different user roles
   - Attempt direct API manipulation

3. **Customize Data**
   - Modify `scripts/seed-mock-data.ts` to add more organizations
   - Add different task types or statuses
   - Create more complex role hierarchies

4. **Document Your Findings**
   - Update README.md with your observations
   - Document any security issues found (and fixed)
   - Add screenshots of the working application

## License

This seeding script is part of the Kovasect portfolio project and is intended for demonstration purposes only.
