# Mock Data for Kovasect Portfolio - Complete Guide

## Overview

I've created a comprehensive mock data seeding system for your Kovasect portfolio project. This will populate your application with realistic demo data to showcase the multi-tenant SaaS capabilities.

## What Was Created

### 1. SQL Migration (`supabase/migrations/999_seed_mock_data.sql`)

- Creates 4 organizations with different characteristics
- Includes verification queries
- Documents the seeding structure

### 2. TypeScript Seeder (`scripts/seed-mock-data.ts`)

- **Main seeding script** - Creates actual users and data
- Uses Supabase Admin API to create users programmatically
- Populates organizations, users, and tasks
- Demonstrates multi-tenant isolation

### 3. Documentation

- `scripts/README.md` - Comprehensive documentation
- `scripts/SETUP.md` - Quick setup guide
- `apps/web/app/seed/page.tsx` - Browser-based seeding UI

### 4. Configuration Updates

- Added `seed` script to `package.json`
- Updated `.env.local` with service role key placeholder
- Updated `.env.example` with required variables

## Demo Data Structure

### Organizations (4 total)

1. **TechCorp Solutions** (`techcorp`)
   - 4 members (1 admin, 3 members)
   - 9 tasks (software development focus)
   - Created 6 months ago

2. **StartupXYZ** (`startupxyz`)
   - 3 members (1 admin, 2 members)
   - 6 tasks (startup/growth focus)
   - Created 2 months ago
   - Includes cross-org member (Alice)

3. **DesignStudio Pro** (`designstudio`)
   - 3 members (2 admins, 1 member)
   - 7 tasks (creative/design focus)
   - Created 1 year ago

4. **ConsultingCo Global** (`consultingco`)
   - 2 members (1 admin, 1 member)
   - 6 tasks (consulting focus)
   - Created 3 years ago

### Users (10+ total)

All demo users have the password: `Demo123!@#`

**Key Demo Accounts:**

- `alice@techcorp.demo` - Admin of TechCorp, Member of StartupXYZ (demonstrates cross-org membership)
- `eve@startupxyz.demo` - Admin of StartupXYZ
- `grace@designstudio.demo` - Admin of DesignStudio
- `jack@consultingco.demo` - Admin of ConsultingCo

### Tasks (30+ total)

Tasks are distributed across organizations with realistic:

- Titles and descriptions
- Status distribution (todo, in_progress, done)
- Creation dates (spanning several months)
- Assignment to different team members

## How to Use

### Quick Start (3 Steps)

1. **Get Service Role Key**

   ```bash
   # Start Supabase (if not running)
   npx supabase start

   # Get the service role key
   npx supabase status
   ```

2. **Update Environment Variables**

   Add to `apps/web/.env.local`:

   ```bash
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

3. **Run the Seeder**
   ```bash
   npm run seed
   ```

### Expected Output

```
🚀 Starting Mock Data Seeding...

📦 Seeding Organizations...
   ✓ Created organization: TechCorp Solutions
   ✓ Created organization: StartupXYZ
   ✓ Created organization: DesignStudio Pro
   ✓ Created organization: ConsultingCo Global

👥 Seeding Users and Organization Members...
   ✓ Created user: alice@techcorp.demo
   ✓ Created user: bob@techcorp.demo
   ...

📋 Seeding Tasks...
   ✓ Created task: Implement user authentication (done)
   ✓ Created task: Design database schema (done)
   ...

🎉 SEEDING COMPLETE!

📝 Demo Credentials:
   Email: alice@techcorp.demo
   Password: Demo123!@#
```

## Testing Multi-Tenant Isolation

### Test Scenario 1: Data Isolation

1. Log in as `alice@techcorp.demo`
2. Note tasks visible (TechCorp + StartupXYZ only)
3. Log out, log in as `eve@startupxyz.demo`
4. Verify Eve only sees StartupXYZ tasks
5. **Confirm**: Alice's TechCorp tasks are NOT visible to Eve

### Test Scenario 2: Role-Based Access

1. Log in as `alice@techcorp.demo` (admin)
2. Delete any TechCorp task (should succeed)
3. Switch to StartupXYZ context (Alice is member)
4. Try to delete Eve's task (should fail/be restricted)

### Test Scenario 3: Cross-Organization Membership

1. Log in as `alice@techcorp.demo`
2. Switch between TechCorp and StartupXYZ
3. Verify different tasks in each organization
4. Verify role changes (admin → member)

## Portfolio Demonstration Tips

When showcasing this project to potential employers/clients:

### 1. Highlight Security Architecture

- Show RLS policies in Supabase dashboard
- Demonstrate that data isolation is database-enforced
- Attempt to access another org's data via API (will fail)

### 2. Emphasize Multi-Tenancy

- Show how one user (Alice) belongs to multiple orgs
- Demonstrate different permissions in different orgs
- Explain the organization_members junction table

### 3. Show Real-World Scenarios

- Task management across teams
- Different organization sizes and maturity levels
- Realistic task statuses and workflows

### 4. Explain Technical Decisions

- Why RLS over application-layer filtering
- How auth.uid() ensures user context
- Why service role bypasses RLS (for seeding only)

## Troubleshooting

### "Missing environment variables"

- Ensure `SUPABASE_SERVICE_ROLE_KEY` is in `.env.local`
- Check that `.env.local` is in `apps/web/` directory

### "Failed to create user"

- Verify Supabase Auth is configured for email/password
- Disable email confirmation in Supabase dashboard (for dev)
- Check service role key is correct

### "Docker not running"

- Start Docker Desktop
- Run `npx supabase start`
- Wait for all services to be healthy

### Tasks not visible after login

- Verify RLS policies are applied
- Check user is member of at least one organization
- Run verification queries in Supabase SQL Editor

## Files Created/Modified

### New Files

```
scripts/
├── seed-mock-data.ts          # Main TypeScript seeder
├── README.md                   # Comprehensive documentation
└── SETUP.md                    # Quick setup guide

supabase/migrations/
└── 999_seed_mock_data.sql     # SQL migration for organizations

apps/web/app/seed/
└── page.tsx                    # Browser-based seeding UI
```

### Modified Files

```
package.json                    # Added "seed" script
apps/web/.env.local            # Added SUPABASE_SERVICE_ROLE_KEY
apps/web/.env.example          # Added service role key placeholder
```

## Next Steps

1. **Run the seeder** to populate your database
2. **Test the application** with demo credentials
3. **Verify RLS policies** are working correctly
4. **Document your findings** in the main README
5. **Take screenshots** for your portfolio
6. **Prepare demo script** for presentations

## Additional Resources

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [Multi-Tenancy Patterns](https://supabase.com/docs/guides/auth/row-level-security#multi-tenancy)
- [Supabase Admin API](https://supabase.com/docs/reference/javascript/admin-api)

## Security Notes

⚠️ **IMPORTANT**:

- Never commit `SUPABASE_SERVICE_ROLE_KEY` to version control
- Only use service role key for seeding/admin tasks
- In production, use proper user signup flows
- This mock data is for DEMO purposes only

## Support

If you encounter issues:

1. Check `scripts/SETUP.md` for quick troubleshooting
2. Review `scripts/README.md` for detailed documentation
3. Verify all migrations are applied: `npx supabase db push`
4. Check Supabase logs: `npx supabase logs`

---

**Created for**: Kovasect Portfolio Project  
**Purpose**: Demonstrate production-ready multi-tenant SaaS architecture  
**Last Updated**: 2026-02-03
