# Quick Setup Guide for Mock Data Seeding

## Step 1: Get Your Service Role Key

### For Local Supabase

1. **Start Docker Desktop** (if not already running)

2. **Start Supabase**:

   ```bash
   npx supabase start
   ```

3. **Get the service role key**:

   ```bash
   npx supabase status
   ```

   Look for the line that says:

   ```
   service_role key: your-service-role-key-starts-with-eyJ...
   ```

4. **Copy the service role key** and add it to `apps/web/.env.local`:
   ```bash
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

### For Remote Supabase

1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **API**
3. Under **Project API keys**, find the **service_role** key
4. Copy it and add to `apps/web/.env.local`

⚠️ **IMPORTANT**: Never commit the service role key to version control!

## Step 2: Run the Seed Script

```bash
npm run seed
```

This will:

- Create 4 organizations
- Create 10+ demo users
- Generate 30+ realistic tasks
- Set up cross-organization memberships

## Step 3: Test the Application

1. **Start the development server** (if not already running):

   ```bash
   cd apps/web
   npm run dev
   ```

2. **Log in with demo credentials**:

   ```
   Email: alice@techcorp.demo
   Password: Demo123!@#
   ```

3. **Explore the data**:
   - View tasks from TechCorp
   - Switch to StartupXYZ organization
   - Create new tasks
   - Test role-based permissions

## Troubleshooting

### "Missing environment variables" Error

Make sure you have all three environment variables in `apps/web/.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54331
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### "Docker not running" Error

1. Start Docker Desktop
2. Wait for it to fully start
3. Run `npx supabase start` again

### "Failed to create user" Error

This usually means:

1. Email authentication is not enabled in Supabase
2. Email confirmations are required (disable for development)
3. Service role key is incorrect

To fix:

1. Go to Supabase Dashboard → Authentication → Providers
2. Enable Email provider
3. Disable "Confirm email" for development

## Next Steps

After seeding, check out:

- [`scripts/README.md`](./README.md) - Full documentation
- Test multi-tenant isolation
- Verify RLS policies
- Explore the demo data

## Quick Reference

### Demo Accounts

| Email                   | Password   | Organization | Role   |
| ----------------------- | ---------- | ------------ | ------ |
| alice@techcorp.demo     | Demo123!@# | TechCorp     | Admin  |
| alice@techcorp.demo     | Demo123!@# | StartupXYZ   | Member |
| eve@startupxyz.demo     | Demo123!@# | StartupXYZ   | Admin  |
| grace@designstudio.demo | Demo123!@# | DesignStudio | Admin  |
| jack@consultingco.demo  | Demo123!@# | ConsultingCo | Admin  |

All passwords are: `Demo123!@#`
