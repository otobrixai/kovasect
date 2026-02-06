/**
 * Mock Data Seeder for Kovasect Portfolio
 * 
 * This script creates realistic demo data to showcase:
 * - Multi-tenant isolation
 * - Role-based access control
 * - Cross-organization membership
 * - Realistic task management scenarios
 * 
 * Usage:
 *   npm run seed
 * 
 * WARNING: This will create real users and data in your Supabase instance
 * Only run in development/demo environments
 */

import { createClient } from '@supabase/supabase-js'

// Configuration
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables:')
  console.error('   - NEXT_PUBLIC_SUPABASE_URL')
  console.error('   - SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

// Create Supabase client with service role (bypasses RLS for seeding)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// ============================================================================
// MOCK DATA DEFINITIONS
// ============================================================================

interface MockUser {
  email: string
  password: string
  name: string
  role: 'admin' | 'member'
}

interface MockOrganization {
  id: string
  name: string
  slug: string
  createdAt: Date
  members: MockUser[]
}

interface MockTask {
  title: string
  description: string
  status: 'todo' | 'in_progress' | 'done'
  createdDaysAgo: number
}

// Organizations with their members
const ORGANIZATIONS: MockOrganization[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'TechCorp Solutions',
    slug: 'techcorp',
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), // 6 months ago
    members: [
      { email: 'alice@techcorp.demo', password: 'Demo123!@#', name: 'Alice Johnson', role: 'admin' },
      { email: 'bob@techcorp.demo', password: 'Demo123!@#', name: 'Bob Smith', role: 'member' },
      { email: 'charlie@techcorp.demo', password: 'Demo123!@#', name: 'Charlie Davis', role: 'member' },
      { email: 'diana@techcorp.demo', password: 'Demo123!@#', name: 'Diana Martinez', role: 'member' },
    ]
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    name: 'StartupXYZ',
    slug: 'startupxyz',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 2 months ago
    members: [
      { email: 'eve@startupxyz.demo', password: 'Demo123!@#', name: 'Eve Wilson', role: 'admin' },
      { email: 'frank@startupxyz.demo', password: 'Demo123!@#', name: 'Frank Brown', role: 'member' },
      { email: 'alice@techcorp.demo', password: 'Demo123!@#', name: 'Alice Johnson', role: 'member' }, // Cross-org member
    ]
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    name: 'DesignStudio Pro',
    slug: 'designstudio',
    createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
    members: [
      { email: 'grace@designstudio.demo', password: 'Demo123!@#', name: 'Grace Lee', role: 'admin' },
      { email: 'henry@designstudio.demo', password: 'Demo123!@#', name: 'Henry Chen', role: 'admin' },
      { email: 'iris@designstudio.demo', password: 'Demo123!@#', name: 'Iris Patel', role: 'member' },
    ]
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    name: 'ConsultingCo Global',
    slug: 'consultingco',
    createdAt: new Date(Date.now() - 1095 * 24 * 60 * 60 * 1000), // 3 years ago
    members: [
      { email: 'jack@consultingco.demo', password: 'Demo123!@#', name: 'Jack Thompson', role: 'admin' },
      { email: 'karen@consultingco.demo', password: 'Demo123!@#', name: 'Karen White', role: 'member' },
    ]
  }
]

// Task templates per organization
const TASK_TEMPLATES: Record<string, MockTask[]> = {
  'techcorp': [
    { title: 'Implement user authentication', description: 'Set up Supabase Auth with email/password flow and RLS policies', status: 'done', createdDaysAgo: 45 },
    { title: 'Design database schema', description: 'Create multi-tenant schema with proper foreign keys and constraints', status: 'done', createdDaysAgo: 40 },
    { title: 'Build dashboard UI', description: 'Create responsive dashboard with task management features', status: 'done', createdDaysAgo: 30 },
    { title: 'Implement RLS policies', description: 'Add comprehensive Row Level Security policies for all tables', status: 'in_progress', createdDaysAgo: 20 },
    { title: 'Add organization management', description: 'Allow users to create and manage organizations', status: 'in_progress', createdDaysAgo: 15 },
    { title: 'Write API documentation', description: 'Document all API endpoints and authentication flows', status: 'todo', createdDaysAgo: 10 },
    { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment', status: 'todo', createdDaysAgo: 5 },
    { title: 'Performance optimization', description: 'Optimize database queries and add proper indexes', status: 'todo', createdDaysAgo: 3 },
    { title: 'Security audit', description: 'Conduct comprehensive security review of RLS policies', status: 'todo', createdDaysAgo: 1 },
  ],
  'startupxyz': [
    { title: 'Product market research', description: 'Analyze competitor landscape and identify unique value proposition', status: 'done', createdDaysAgo: 50 },
    { title: 'MVP feature planning', description: 'Define core features for minimum viable product', status: 'done', createdDaysAgo: 40 },
    { title: 'Pitch deck creation', description: 'Create investor pitch deck with market analysis and projections', status: 'in_progress', createdDaysAgo: 25 },
    { title: 'User testing sessions', description: 'Conduct user interviews and usability testing', status: 'in_progress', createdDaysAgo: 15 },
    { title: 'Fundraising outreach', description: 'Reach out to potential investors and schedule meetings', status: 'todo', createdDaysAgo: 8 },
    { title: 'Beta launch preparation', description: 'Prepare for beta launch with early adopters', status: 'todo', createdDaysAgo: 2 },
  ],
  'designstudio': [
    { title: 'Client branding project - Acme Corp', description: 'Complete logo design and brand guidelines for new client', status: 'done', createdDaysAgo: 60 },
    { title: 'Website redesign - TechStart', description: 'Modern, responsive website redesign with improved UX', status: 'done', createdDaysAgo: 45 },
    { title: 'Mobile app UI - HealthTrack', description: 'Design mobile app interface for health tracking application', status: 'in_progress', createdDaysAgo: 30 },
    { title: 'Marketing materials - SpringFest', description: 'Create posters, banners, and social media graphics', status: 'in_progress', createdDaysAgo: 20 },
    { title: 'Portfolio website update', description: 'Update studio portfolio with recent projects', status: 'in_progress', createdDaysAgo: 10 },
    { title: 'Client presentation - RetailCo', description: 'Prepare design concepts for client review meeting', status: 'todo', createdDaysAgo: 5 },
    { title: 'Design system documentation', description: 'Document reusable components and design patterns', status: 'todo', createdDaysAgo: 2 },
  ],
  'consultingco': [
    { title: 'Q1 Financial Analysis', description: 'Complete quarterly financial analysis for enterprise client', status: 'done', createdDaysAgo: 90 },
    { title: 'Strategic planning workshop', description: 'Facilitate strategic planning session with C-suite executives', status: 'done', createdDaysAgo: 60 },
    { title: 'Digital transformation roadmap', description: 'Create 3-year digital transformation strategy', status: 'in_progress', createdDaysAgo: 40 },
    { title: 'Process optimization study', description: 'Analyze and optimize client operational processes', status: 'in_progress', createdDaysAgo: 25 },
    { title: 'Change management plan', description: 'Develop change management strategy for organizational restructure', status: 'todo', createdDaysAgo: 15 },
    { title: 'Executive coaching sessions', description: 'Conduct leadership coaching for senior management', status: 'todo', createdDaysAgo: 7 },
  ]
}

// ============================================================================
// SEEDING FUNCTIONS
// ============================================================================

async function createOrGetUser(email: string, password: string, name: string): Promise<string> {
  console.log(`   Creating user: ${email}`)
  
  // Try to create the user
  const { data: signUpData, error: signUpError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name }
  })

  if (signUpError) {
    // User might already exist, try to get them
    const { data: users, error: listError } = await supabase.auth.admin.listUsers()
    
    if (listError) {
      throw new Error(`Failed to create or find user ${email}: ${listError.message}`)
    }

    const existingUser = users.users.find(u => u.email === email)
    if (existingUser) {
      console.log(`   ✓ User already exists: ${email}`)
      return existingUser.id
    }
    
    throw new Error(`Failed to create user ${email}: ${signUpError.message}`)
  }

  console.log(`   ✓ Created user: ${email}`)
  return signUpData.user.id
}

async function seedOrganizations() {
  console.log('\n📦 Seeding Organizations...')
  
  for (const org of ORGANIZATIONS) {
    const { error } = await supabase
      .from('organizations')
      .upsert({
        id: org.id,
        name: org.name,
        slug: org.slug,
        created_at: org.createdAt.toISOString(),
        updated_at: org.createdAt.toISOString()
      })

    if (error) {
      console.error(`   ❌ Failed to create ${org.name}:`, error.message)
    } else {
      console.log(`   ✓ Created organization: ${org.name}`)
    }
  }
}

async function seedUsers() {
  console.log('\n👥 Seeding Users and Organization Members...')
  
  // Collect all unique users
  const uniqueUsers = new Map<string, MockUser>()
  for (const org of ORGANIZATIONS) {
    for (const member of org.members) {
      if (!uniqueUsers.has(member.email)) {
        uniqueUsers.set(member.email, member)
      }
    }
  }

  // Create users
  const userIdMap = new Map<string, string>()
  for (const [email, user] of uniqueUsers) {
    try {
      const userId = await createOrGetUser(email, user.password, user.name)
      userIdMap.set(email, userId)
    } catch (error) {
      console.error(`   ❌ Error with user ${email}:`, error)
    }
  }

  // Create organization memberships
  console.log('\n🔗 Creating Organization Memberships...')
  for (const org of ORGANIZATIONS) {
    for (const member of org.members) {
      const userId = userIdMap.get(member.email)
      if (!userId) {
        console.error(`   ❌ User ID not found for ${member.email}`)
        continue
      }

      const { error } = await supabase
        .from('organization_members')
        .upsert({
          organization_id: org.id,
          user_id: userId,
          role: member.role
        }, {
          onConflict: 'organization_id,user_id'
        })

      if (error) {
        console.error(`   ❌ Failed to add ${member.email} to ${org.name}:`, error.message)
      } else {
        console.log(`   ✓ Added ${member.email} to ${org.name} as ${member.role}`)
      }
    }
  }

  return userIdMap
}

async function seedTasks(userIdMap: Map<string, string>) {
  console.log('\n📋 Seeding Tasks...')
  
  for (const org of ORGANIZATIONS) {
    const templates = TASK_TEMPLATES[org.slug] || []
    console.log(`\n   Organization: ${org.name}`)
    
    // Get a random member to assign tasks to
    const members = org.members.map(m => userIdMap.get(m.email)).filter(Boolean) as string[]
    
    if (members.length === 0) {
      console.error(`   ❌ No members found for ${org.name}`)
      continue
    }

    for (const template of templates) {
      // Randomly assign task to a member
      const createdBy = members[Math.floor(Math.random() * members.length)]
      const createdAt = new Date(Date.now() - template.createdDaysAgo * 24 * 60 * 60 * 1000)

      const { error } = await supabase
        .from('tasks')
        .insert({
          organization_id: org.id,
          created_by: createdBy,
          title: template.title,
          description: template.description,
          status: template.status,
          created_at: createdAt.toISOString(),
          updated_at: createdAt.toISOString()
        })

      if (error) {
        console.error(`   ❌ Failed to create task "${template.title}":`, error.message)
      } else {
        console.log(`   ✓ Created task: ${template.title} (${template.status})`)
      }
    }
  }
}

async function printSummary() {
  console.log('\n' + '='.repeat(80))
  console.log('📊 SEEDING SUMMARY')
  console.log('='.repeat(80))

  // Organizations
  const { data: orgs } = await supabase
    .from('organizations')
    .select('id, name')
  console.log(`\n✓ Organizations: ${orgs?.length || 0}`)
  orgs?.forEach(org => console.log(`  - ${org.name}`))

  // Users per organization
  console.log('\n✓ Organization Members:')
  for (const org of ORGANIZATIONS) {
    const { data: members } = await supabase
      .from('organization_members')
      .select('role')
      .eq('organization_id', org.id)
    
    const adminCount = members?.filter(m => m.role === 'admin').length || 0
    const memberCount = members?.filter(m => m.role === 'member').length || 0
    console.log(`  - ${org.name}: ${adminCount} admin(s), ${memberCount} member(s)`)
  }

  // Tasks per organization
  console.log('\n✓ Tasks:')
  for (const org of ORGANIZATIONS) {
    const { data: tasks } = await supabase
      .from('tasks')
      .select('status')
      .eq('organization_id', org.id)
    
    const todoCount = tasks?.filter(t => t.status === 'todo').length || 0
    const inProgressCount = tasks?.filter(t => t.status === 'in_progress').length || 0
    const doneCount = tasks?.filter(t => t.status === 'done').length || 0
    const total = tasks?.length || 0
    
    console.log(`  - ${org.name}: ${total} tasks (${doneCount} done, ${inProgressCount} in progress, ${todoCount} todo)`)
  }

  console.log('\n' + '='.repeat(80))
  console.log('🎉 SEEDING COMPLETE!')
  console.log('='.repeat(80))
  console.log('\n📝 Demo Credentials:')
  console.log('   Email: alice@techcorp.demo')
  console.log('   Password: Demo123!@#')
  console.log('   (This user is admin of TechCorp and member of StartupXYZ)')
  console.log('\n   Email: eve@startupxyz.demo')
  console.log('   Password: Demo123!@#')
  console.log('   (This user is admin of StartupXYZ)')
  console.log('\n💡 Try logging in as different users to see multi-tenant isolation!')
  console.log('='.repeat(80) + '\n')
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('🚀 Starting Mock Data Seeding...')
  console.log('⚠️  WARNING: This will create real data in your Supabase instance')
  console.log('')

  try {
    await seedOrganizations()
    const userIdMap = await seedUsers()
    await seedTasks(userIdMap)
    await printSummary()
  } catch (error) {
    console.error('\n❌ Seeding failed:', error)
    process.exit(1)
  }
}

main()
